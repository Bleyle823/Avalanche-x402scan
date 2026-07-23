import { createEnv } from '@t3-oss/env-nextjs';
import { z } from 'zod';

const isDev = process.env.NODE_ENV !== 'production';

/** Required in production; optional locally so explorer UI can boot without CDP/Stripe. */
const requiredInProd = () =>
  isDev ? z.string().optional() : z.string().min(1);

export const env = createEnv({
  server: {
    SCAN_DATABASE_URL: z.url(),
    SCAN_DATABASE_URL_UNPOOLED: z.url(),
    CDP_API_KEY_NAME: requiredInProd(),
    CDP_API_KEY_ID: requiredInProd(),
    CDP_API_KEY_SECRET: requiredInProd(),
    CDP_WALLET_SECRET: requiredInProd(),
    HIDE_TRPC_LOGS: z.coerce.boolean().optional(),
    GITHUB_TOKEN: z.string().optional(),
    CRON_SECRET: isDev ? z.string().optional() : z.string().min(1),
    FREEPIK_API_KEY: z.string().optional(),
    BLOB_READ_WRITE_TOKEN: z.string().optional(),
    FREE_TIER_WALLET_NAME: isDev
      ? z.string().optional().default('avax402-dev')
      : z.string().min(1),
    INVITE_WALLET_NAME: z.string().optional(),
    TRANSFERS_DB_URL: z.url(),
    TRANSFERS_DB_URL_REPLICA_1: z.url().optional(),
    TRANSFERS_DB_URL_REPLICA_2: z.url().optional(),
    TRANSFERS_DB_URL_REPLICA_3: z.url().optional(),
    TRANSFERS_DB_URL_REPLICA_4: z.url().optional(),
    TRANSFERS_DB_URL_REPLICA_5: z.url().optional(),
    REDIS_URL: z.string().optional(),
    REDIS_DISABLE: z.coerce.boolean().optional().default(false),
    ECHO_APP_ID: z.string().default('7fed205e-3aa5-44af-83a3-f7ae5e49dba4'),
    ECHO_PROXY_URL: z.url().optional(),
    ANALYTICS_CLICKHOUSE_URL: z.string().url().optional(),
    ANALYTICS_CLICKHOUSE_USER: z.string().optional(),
    ANALYTICS_CLICKHOUSE_PASSWORD: z.string().optional(),
    ANALYTICS_CLICKHOUSE_DATABASE: z.string().optional(),
    PARTNERS_CLICKHOUSE_URL: z.string().url().optional(),
    PARTNERS_CLICKHOUSE_USER: z.string().optional(),
    PARTNERS_CLICKHOUSE_PASSWORD: z.string().optional(),
    PARTNERS_CLICKHOUSE_DATABASE: z.string().optional(),
    JINA_API_KEY: z.string().optional(),
    RESOURCE_SEARCH_API_KEY: z.string().optional(),
    STRIPE_SECRET_KEY: requiredInProd(),
    DISCORD_TELEMETRY_WEBHOOK_URL: z.string().optional(),
  },
  client: {
    NEXT_PUBLIC_APP_URL: z
      .url()
      .default(
        process.env.NEXT_PUBLIC_APP_URL ??
          (process.env.VERCEL_ENV === 'production'
            ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
            : process.env.VERCEL_ENV === 'preview'
              ? `https://${process.env.VERCEL_BRANCH_URL}`
              : 'http://localhost:3000')
      ),
    NEXT_PUBLIC_PROXY_URL: z.url(),
    NEXT_PUBLIC_NODE_ENV: z
      .enum(['development', 'production'])
      .default('development'),
    NEXT_PUBLIC_CDP_PROJECT_ID: z.string().optional(),
    NEXT_PUBLIC_CDP_APP_ID: z.string().optional(),
    NEXT_PUBLIC_POSTHOG_KEY: z.string().optional(),
    NEXT_PUBLIC_POSTHOG_HOST: z.string().optional(),
    NEXT_PUBLIC_ENABLE_COMPOSER: z.string().optional().default('true'),
    NEXT_PUBLIC_SOLANA_RPC_URL: z
      .url()
      .default('https://api.mainnet-beta.solana.com'),
    NEXT_PUBLIC_BASE_RPC_URL: z.url().optional(),
    NEXT_PUBLIC_AVALANCHE_RPC_URL: z.url().optional(),
    NEXT_PUBLIC_VERCEL_ENV: z
      .enum(['development', 'preview', 'production'])
      .optional(),
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: isDev
      ? z.string().optional().default('pk_test_placeholder')
      : z.string().min(1),
  },
  experimental__runtimeEnv: {
    NEXT_PUBLIC_APP_URL:
      process.env.NEXT_PUBLIC_APP_URL ??
      (process.env.VERCEL_ENV === 'production'
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : process.env.VERCEL_ENV === 'preview'
          ? `https://${process.env.VERCEL_BRANCH_URL}`
          : 'http://localhost:3000'),
    NEXT_PUBLIC_PROXY_URL: process.env.NEXT_PUBLIC_PROXY_URL,
    NEXT_PUBLIC_NODE_ENV: process.env.NODE_ENV ?? 'development',
    NEXT_PUBLIC_CDP_PROJECT_ID: process.env.NEXT_PUBLIC_CDP_PROJECT_ID,
    NEXT_PUBLIC_CDP_APP_ID: process.env.NEXT_PUBLIC_CDP_APP_ID,
    NEXT_PUBLIC_POSTHOG_KEY: process.env.NEXT_PUBLIC_POSTHOG_KEY,
    NEXT_PUBLIC_POSTHOG_HOST: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    NEXT_PUBLIC_ENABLE_COMPOSER: process.env.NEXT_PUBLIC_ENABLE_COMPOSER,
    NEXT_PUBLIC_SOLANA_RPC_URL: process.env.NEXT_PUBLIC_SOLANA_RPC_URL,
    NEXT_PUBLIC_BASE_RPC_URL: process.env.NEXT_PUBLIC_BASE_RPC_URL,
    NEXT_PUBLIC_AVALANCHE_RPC_URL: process.env.NEXT_PUBLIC_AVALANCHE_RPC_URL,
    NEXT_PUBLIC_VERCEL_ENV: process.env.VERCEL_ENV,
    NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
  },
  emptyStringAsUndefined: true,
});
