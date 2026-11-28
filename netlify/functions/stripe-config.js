/**
 * Returns only the Stripe publishable key for the browser.
 * Secret key is never included.
 */
exports.handler = async () => {
  const publishableKey = process.env.STRIPE_PUBLISHABLE_KEY || ''

  if (!publishableKey || !publishableKey.startsWith('pk_')) {
    return json(500, {
      error: 'STRIPE_PUBLISHABLE_KEY is not set in Netlify environment variables.',
    })
  }

  return json(200, { publishableKey })
}

function json(statusCode, body) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    },
    body: JSON.stringify(body),
  }
}
