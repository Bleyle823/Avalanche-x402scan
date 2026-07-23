import Stripe from 'stripe';

import { env } from '@/env';

/** Null in local dev when STRIPE_SECRET_KEY is unset. */
export const stripe: Stripe | null = env.STRIPE_SECRET_KEY
  ? new Stripe(env.STRIPE_SECRET_KEY)
  : null;

export function requireStripe(): Stripe {
  if (!stripe) {
    throw new Error(
      'STRIPE_SECRET_KEY is not configured. Set it in apps/scan/.env to use onramp.'
    );
  }
  return stripe;
}
