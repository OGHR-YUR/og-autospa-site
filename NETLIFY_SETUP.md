# Netlify setup — O.G. AutoSpa site

Do this in the browser while signed into **your** Netlify account. An agent cannot log in for you.

## 1. Create a site from this GitHub repo

1. Go to [app.netlify.com](https://app.netlify.com) and sign in.
2. **Add new site** → **Import an existing project** → **Deploy with GitHub**.
3. Authorize Netlify if prompted, then choose **`OGHR-YUR/og-autospa-site`**.
4. Settings:
   - **Branch to deploy:** `main` (merge feature work into `main` first if needed)
   - **Build command:** `npm install` (installs the `stripe` package for Functions; matches `netlify.toml`)
   - **Publish directory:** `.` (repo root)
   - **Functions directory:** `netlify/functions`
5. Click **Deploy site**.

After the first deploy, open the temporary `*.netlify.app` URL and confirm the homepage loads. Submit a test message on **Contact** and check **Forms** for the `contact` form.

## 2. Stripe environment variables (required for deposits)

Deposits are charged with **Stripe** via Netlify Functions. **Never put the secret key in HTML/JS committed to the repo.**

### Get the keys from Stripe

1. Create or open your account at [dashboard.stripe.com](https://dashboard.stripe.com).
2. Use **Test mode** first (toggle in the Dashboard).
3. Go to **Developers → API keys**:
   - **Publishable key** starts with `pk_test_` (or `pk_live_` in live mode)
   - **Secret key** starts with `sk_test_` (or `sk_live_`) — click Reveal; copy once into Netlify only
4. Go to **Developers → Webhooks → Add endpoint**:
   - Endpoint URL: `https://<your-netlify-site>/.netlify/functions/stripe-webhook`  
     (or `https://<your-domain>/api/stripe-webhook` after custom domain + redirects)
   - Listen to events: `payment_intent.succeeded`, `payment_intent.payment_failed`
   - After creating, open the endpoint → **Reveal** signing secret (`whsec_...`)

### Add variables in Netlify

**Site configuration → Environment variables → Add a variable** (for all deploy contexts, or at least Production + Deploy Previews):

| Variable | Example / source | Used by |
|---|---|---|
| `STRIPE_PUBLISHABLE_KEY` | `pk_test_...` from Stripe API keys | `stripe-config` function → browser Stripe.js |
| `STRIPE_SECRET_KEY` | `sk_test_...` from Stripe API keys | `create-payment-intent`, `stripe-webhook` (**server only**) |
| `STRIPE_WEBHOOK_SECRET` | `whsec_...` from webhook endpoint | `stripe-webhook` signature verify |

Redeploy the site after saving env vars (**Deploys → Trigger deploy**).

### Quick test

1. Open `/book.html`, accept Terms, continue to deposit checkout.
2. Use Stripe test card `4242 4242 4242 4242`, any future expiry, any CVC.
3. Confirm payment succeeds and the webhook logs `payment_intent.succeeded` in Netlify Functions logs / Stripe Dashboard → Webhooks.

## 3. Add custom domain `ogautospa.com`

1. In the Netlify site: **Domain management** → **Add a domain** → enter `ogautospa.com`.
2. Add `www.ogautospa.com` if you want www (Netlify can redirect www ↔ apex).
3. Prefer **Netlify DNS**: at Squarespace Domains, set nameservers to the ones Netlify lists.
4. Wait for DNS → enable **HTTPS**.

Then update the Stripe webhook URL to your custom domain `/api/stripe-webhook` (or `/.netlify/functions/stripe-webhook`).

## 4. API endpoints (after deploy)

| Path | Purpose |
|---|---|
| `GET /api/stripe-config` | Returns `{ publishableKey }` only |
| `POST /api/create-payment-intent` | Body: `{ amountCents, serviceId, serviceName, vehicleSize, customerEmail, customerName }` → `{ clientSecret, paymentIntentId }` |
| `POST /api/stripe-webhook` | Stripe event receiver |

The customer app under `og-autospa-app/` can call the same `/api/create-payment-intent` URL when hosted on this Netlify site (or point `VITE_API_BASE` at the site origin).

## 5. After go-live checklist

- Confirm `https://ogautospa.com` loads this static site.
- Test contact form + deposit payment on the custom domain.
- Switch Stripe to **live** keys and update Netlify env + webhook when ready for real cards.
- Optional: Netlify Forms notification email for contact submissions.

## Notes

- Secret keys must live only in the Netlify dashboard (or a secrets manager)—never in client files, `netlify.toml` values, or git.
- `netlify.toml` documents the variable **names** only; it does not store secrets.
- Booking no longer depends on the old Acuity `example.com` iframe for deposits; pay deposit on `/book.html` via Stripe.
