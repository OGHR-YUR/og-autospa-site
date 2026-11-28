const Stripe = require('stripe')

/**
 * Creates a Stripe PaymentIntent for a booking deposit.
 * Expects JSON: { amountCents, currency?, serviceId?, serviceName?, vehicleSize?, customerEmail?, customerName? }
 * Uses STRIPE_SECRET_KEY from Netlify env — never exposed to the client.
 */
exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: corsHeaders(), body: '' }
  }

  if (event.httpMethod !== 'POST') {
    return json(405, { error: 'Method not allowed' })
  }

  const secret = process.env.STRIPE_SECRET_KEY
  if (!secret || !secret.startsWith('sk_')) {
    return json(500, {
      error: 'STRIPE_SECRET_KEY is not set in Netlify environment variables.',
    })
  }

  let payload
  try {
    payload = JSON.parse(event.body || '{}')
  } catch {
    return json(400, { error: 'Invalid JSON body' })
  }

  const amountCents = Number(payload.amountCents)
  if (!Number.isInteger(amountCents) || amountCents < 50) {
    return json(400, {
      error: 'amountCents must be an integer of at least 50 (Stripe minimum).',
    })
  }

  // Soft cap to avoid accidental huge charges (adjust if packages grow)
  if (amountCents > 500000) {
    return json(400, { error: 'amountCents exceeds allowed maximum.' })
  }

  const currency = (payload.currency || 'usd').toLowerCase()
  const stripe = new Stripe(secret)

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountCents,
      currency,
      automatic_payment_methods: { enabled: true },
      receipt_email: payload.customerEmail || undefined,
      metadata: {
        type: 'deposit',
        serviceId: String(payload.serviceId || ''),
        serviceName: String(payload.serviceName || ''),
        vehicleSize: String(payload.vehicleSize || ''),
        customerName: String(payload.customerName || ''),
        source: 'og-autospa-site',
      },
      description:
        payload.serviceName
          ? `Deposit — ${payload.serviceName}`
          : 'O.G. AutoSpa booking deposit',
    })

    return json(200, {
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      amountCents: paymentIntent.amount,
      currency: paymentIntent.currency,
    })
  } catch (err) {
    console.error('create-payment-intent error', err)
    return json(502, {
      error: err.message || 'Unable to create PaymentIntent',
    })
  }
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  }
}

function json(statusCode, body) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(),
    },
    body: JSON.stringify(body),
  }
}
