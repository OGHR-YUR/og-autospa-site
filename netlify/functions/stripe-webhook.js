const Stripe = require('stripe')

/**
 * Stripe webhook endpoint.
 * Configure in Stripe Dashboard → Developers → Webhooks:
 *   URL: https://<your-site>/.netlify/functions/stripe-webhook
 *   (or https://<your-site>/api/stripe-webhook if redirects are enabled)
 * Events: payment_intent.succeeded, payment_intent.payment_failed
 *
 * Requires STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET in Netlify env.
 */
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method not allowed' }
  }

  const secret = process.env.STRIPE_SECRET_KEY
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!secret || !webhookSecret) {
    console.error('Missing STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET')
    return { statusCode: 500, body: 'Webhook not configured' }
  }

  const stripe = new Stripe(secret)
  const signature = event.headers['stripe-signature'] || event.headers['Stripe-Signature']

  let stripeEvent
  try {
    const rawBody = event.isBase64Encoded
      ? Buffer.from(event.body || '', 'base64').toString('utf8')
      : event.body || ''
    stripeEvent = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret)
  } catch (err) {
    console.error('Webhook signature verification failed', err.message)
    return { statusCode: 400, body: `Webhook Error: ${err.message}` }
  }

  switch (stripeEvent.type) {
    case 'payment_intent.succeeded': {
      const pi = stripeEvent.data.object
      console.log('Deposit payment succeeded', {
        id: pi.id,
        amount: pi.amount,
        metadata: pi.metadata,
      })
      // Extend later: email owner, write to a store, sync booking calendar, etc.
      break
    }
    case 'payment_intent.payment_failed': {
      const pi = stripeEvent.data.object
      console.log('Deposit payment failed', {
        id: pi.id,
        error: pi.last_payment_error?.message,
      })
      break
    }
    default:
      console.log(`Unhandled Stripe event: ${stripeEvent.type}`)
  }

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ received: true }),
  }
}
