/**
 * One-shot Avalanche backfill via Routescan + C-Chain RPC.
 * Seeds TransferEvent rows for known Avalanche facilitator settlers
 * without requiring BITQUERY_API_KEY / Trigger.dev.
 *
 * Usage (from repo root):
 *   $env:TRANSFERS_DB_URL="..."; pnpm --filter @x402scan/sync-transfers exec tsx --tsconfig tsconfig.json scripts/seed-avalanche-routescan.ts
 */
import { createManyTransferEvents } from '../db/services';
import { FACILITATORS_BY_CHAIN } from '../trigger/lib/facilitators';
import { Network } from '../trigger/types';
import { TRANSFER_TOPIC } from '../trigger/lib/constants';

const USDC = '0xb97ef9ef8734c71904d8002f8b6bc66dd9c48a6e';
const ROUTESCAN =
  'https://api.routescan.io/v2/network/mainnet/evm/43114/etherscan/api';
const RPC =
  process.env.AVALANCHE_RPC_URL ?? 'https://api.avax.network/ext/bc/C/rpc';
const PROVIDER = 'routescan-seed';
const TX_LIMIT = 25;

type RoutescanTx = {
  hash: string;
  from: string;
  timeStamp: string;
  isError: string;
  txreceipt_status?: string;
};

type RpcLog = {
  address: string;
  topics: string[];
  data: string;
  logIndex: string;
};

function topicToAddress(topic: string): string {
  return `0x${topic.slice(26).toLowerCase()}`;
}

async function routescanTxList(address: string): Promise<RoutescanTx[]> {
  const url = new URL(ROUTESCAN);
  url.searchParams.set('module', 'account');
  url.searchParams.set('action', 'txlist');
  url.searchParams.set('address', address);
  url.searchParams.set('startblock', '0');
  url.searchParams.set('endblock', '99999999');
  url.searchParams.set('page', '1');
  url.searchParams.set('offset', String(TX_LIMIT));
  url.searchParams.set('sort', 'desc');

  const res = await fetch(url);
  const json = (await res.json()) as {
    status: string;
    result: RoutescanTx[] | string;
  };
  if (json.status !== '1' || !Array.isArray(json.result)) {
    return [];
  }
  return json.result.filter(
    tx => tx.isError === '0' && tx.txreceipt_status !== '0'
  );
}

async function getReceipt(txHash: string): Promise<{ logs: RpcLog[] } | null> {
  const res = await fetch(RPC, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'eth_getTransactionReceipt',
      params: [txHash],
    }),
  });
  const json = (await res.json()) as {
    result: { logs: RpcLog[]; status: string } | null;
  };
  if (!json.result || json.result.status === '0x0') return null;
  return json.result;
}

async function sleep(ms: number) {
  await new Promise(r => setTimeout(r, ms));
}

async function main() {
  if (!process.env.TRANSFERS_DB_URL) {
    throw new Error('TRANSFERS_DB_URL is required');
  }

  const facilitators = FACILITATORS_BY_CHAIN(Network.AVALANCHE);
  console.log(
    `Avalanche facilitators: ${facilitators.map(f => f.id).join(', ')}`
  );

  let totalSaved = 0;

  for (const facilitator of facilitators) {
    const configs = facilitator.addresses[Network.AVALANCHE] ?? [];
    for (const config of configs) {
      if (!config.enabled) {
        console.log(`skip disabled ${facilitator.id}:${config.address}`);
        continue;
      }

      console.log(`fetching txs for ${facilitator.id}:${config.address}`);
      const txs = await routescanTxList(config.address);
      console.log(`  ${txs.length} successful txs`);

      const batch: Parameters<typeof createManyTransferEvents>[0] = [];

      for (const tx of txs) {
        await sleep(120);
        const receipt = await getReceipt(tx.hash);
        if (!receipt) continue;

        const usdcLogs = receipt.logs.filter(
          log =>
            log.address.toLowerCase() === USDC &&
            log.topics[0]?.toLowerCase() === TRANSFER_TOPIC.toLowerCase() &&
            log.topics.length >= 3
        );

        for (const log of usdcLogs) {
          const sender = topicToAddress(log.topics[1]!);
          const recipient = topicToAddress(log.topics[2]!);
          const amount = Number(BigInt(log.data));
          const logIndex = Number.parseInt(log.logIndex, 16);

          batch.push({
            address: USDC,
            transaction_from: tx.from.toLowerCase(),
            sender,
            recipient,
            amount,
            block_timestamp: new Date(Number(tx.timeStamp) * 1000),
            tx_hash: tx.hash.toLowerCase(),
            chain: 'avalanche',
            provider: PROVIDER,
            decimals: 6,
            facilitator_id: facilitator.id,
            log_index: logIndex,
          });
        }
      }

      if (batch.length === 0) {
        console.log(`  no USDC Transfer logs found`);
        continue;
      }

      const result = await createManyTransferEvents(batch);
      totalSaved += result.count;
      console.log(
        `  saved ${result.count}/${batch.length} events (${batch.length - result.count} dupes)`
      );
    }
  }

  console.log(`Done. Inserted ${totalSaved} Avalanche transfer events.`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
