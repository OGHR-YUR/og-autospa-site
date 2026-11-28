import { loadStripe, type Stripe } from '@stripe/stripe-js'

/**
 * Prefer Netlify-hosted publishable key (same site Functions).
 * Fallback: VITE_STRIPE_PUBLISHABLE_KEY for local/dev only (never put sk_ here).
 */
export const API_BASE =
  (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/$/, '') ||
  (typeof window !== 'undefined' ? '' : '')

let cachedPublishableKey: string | null = null
let stripePromise: Promise<Stripe | null> | null = null

export async function fetchPublishableKey(): Promise<string> {
  if (cachedPublishableKey) return cachedPublishableKey

  const fromEnv = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY?.trim()
  if (fromEnv && fromEnv.startsWith('pk_') && !fromEnv.includes('replace')) {
    cachedPublishableKey = fromEnv
    return fromEnv
  }

  const res = await fetch(`${API_BASE}/api/stripe-config`)
  const data = (await res.json().catch(() => ({}))) as { publishableKey?: string; error?: string }
  if (!res.ok || !data.publishableKey) {
    throw new Error(data.error || 'STRIPE_PUBLISHABLE_KEY is not available from /api/stripe-config')
  }
  cachedPublishableKey = data.publishableKey
  return data.publishableKey
}

export function isStripeConfigured(): boolean {
  const fromEnv = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY?.trim() || ''
  return (
    Boolean(cachedPublishableKey) ||
    (fromEnv.startsWith('pk_') && !fromEnv.includes('replace'))
  )
}

export function getStripe(): Promise<Stripe | null> {
  if (!stripePromise) {
    stripePromise = fetchPublishableKey()
      .then((key) => loadStripe(key))
      .catch(() => null)
  }
  return stripePromise
}
