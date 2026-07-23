import { schedules, logger } from '@trigger.dev/sdk/v3';
import { createManyTransferEvents, getTransferEvents } from '@/db/services';
import { FACILITATORS_BY_CHAIN } from '@/trigger/lib/facilitators';
import { Network } from '@/trigger/types';
import { TRANSFER_TOPIC } from '@/trigger/lib/constants';

const USDC = '0xb97ef9ef8734c71904d8002f8b6bc66dd9c48a6e';
const ROUTESCAN =
  'https://api.routescan.io/v2/network/mainnet/evm/43114/etherscan/api';
const RPC =
  process.env.AVALANCHE_RPC_URL ?? 'https://api.avax.network/ext/bc/C/rpc';
const PROVIDER = 'routescan';
const PAGE_SIZE = 50;
const ENABLED = true;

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

async function sleep(ms: number) {
  await new Promise(r => setTimeout(r, ms));
}

async function routescanTxList(
  address: string,
  startTimestamp: number
): Promise<RoutescanTx[]> {
  const url = new URL(ROUTESCAN);
  url.searchParams.set('module', 'account');
  url.searchParams.set('action', 'txlist');
  url.searchParams.set('address', address);
  url.searchParams.set('startblock', '0');
  url.searchParams.set('endblock', '99999999');
  url.searchParams.set('page', '1');
  url.searchParams.set('offset', String(PAGE_SIZE));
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
    tx =>
      tx.isError === '0' &&
      tx.txreceipt_status !== '0' &&
      Number(tx.timeStamp) >= startTimestamp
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

async function syncFacilitatorAddress(
  facilitatorId: string,
  address: string,
  syncStartDate: Date
) {
  const mostRecent = await getTransferEvents({
    orderBy: { block_timestamp: 'desc' },
    take: 1,
    where: {
      chain: 'avalanche',
      transaction_from: address.toLowerCase(),
      provider: PROVIDER,
    },
  });

  const since = mostRecent[0]?.block_timestamp
    ? new Date(mostRecent[0].block_timestamp.getTime() + 1000)
    : syncStartDate;

  logger.log(
    `[avalanche] Syncing ${facilitatorId}:${address} since ${since.toISOString()}`
  );

  const txs = await routescanTxList(
    address,
    Math.floor(since.getTime() / 1000)
  );
  logger.log(`[avalanche] Found ${txs.length} candidate txs`);

  const batch = [];
  for (const tx of txs) {
    await sleep(100);
    const receipt = await getReceipt(tx.hash);
    if (!receipt) continue;

    const usdcLogs = receipt.logs.filter(
      log =>
        log.address.toLowerCase() === USDC &&
        log.topics[0]?.toLowerCase() === TRANSFER_TOPIC.toLowerCase() &&
        log.topics.length >= 3
    );

    for (const log of usdcLogs) {
      batch.push({
        address: USDC,
        transaction_from: tx.from.toLowerCase(),
        sender: topicToAddress(log.topics[1]!),
        recipient: topicToAddress(log.topics[2]!),
        amount: Number(BigInt(log.data)),
        block_timestamp: new Date(Number(tx.timeStamp) * 1000),
        tx_hash: tx.hash.toLowerCase(),
        chain: 'avalanche',
        provider: PROVIDER,
        decimals: 6,
        facilitator_id: facilitatorId,
        log_index: Number.parseInt(log.logIndex, 16),
      });
    }
  }

  if (batch.length === 0) {
    logger.log(`[avalanche] No new USDC transfers for ${facilitatorId}`);
    return 0;
  }

  const result = await createManyTransferEvents(batch);
  logger.log(
    `[avalanche] Saved ${result.count}/${batch.length} for ${facilitatorId}`
  );
  return result.count;
}

export const avalancheSyncTransfers = ENABLED
  ? schedules.task({
      id: 'avalanche-routescan',
      cron: '*/30 * * * *',
      maxDuration: 600,
      run: async () => {
        const facilitators = FACILITATORS_BY_CHAIN(Network.AVALANCHE);
        let total = 0;

        for (const facilitator of facilitators) {
          for (const config of facilitator.addresses[Network.AVALANCHE] ?? []) {
            if (!config.enabled) continue;
            total += await syncFacilitatorAddress(
              facilitator.id,
              config.address,
              config.syncStartDate
            );
          }
        }

        logger.log(`[avalanche] Routescan sync complete, inserted ${total}`);
      },
    })
  : undefined;
