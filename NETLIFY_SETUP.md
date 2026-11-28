# Netlify setup — O.G. AutoSpa site

Do this in the browser while signed into **your** Netlify account. An agent cannot log in for you.

## 1. Create a site from this GitHub repo

1. Go to [app.netlify.com](https://app.netlify.com) and sign in.
2. **Add new site** → **Import an existing project** → **Deploy with GitHub**.
3. Authorize Netlify if prompted, then choose **`OGHR-YUR/og-autospa-site`**.
4. Settings:
   - **Branch to deploy:** `main` (use your production branch; merge feature work into `main` first if needed)
   - **Build command:** leave empty (this site has no build step)
   - **Publish directory:** `.` (repo root — matches `netlify.toml`)
5. Click **Deploy site**.

After the first deploy, open the temporary `*.netlify.app` URL and confirm the homepage loads. Submit a test message on **Contact** and check **Site configuration → Forms** (or **Forms** in the site nav) for the `contact` form.

## 2. Add custom domain `ogautospa.com`

1. In the Netlify site: **Domain management** → **Add a domain** → enter `ogautospa.com`.
2. Add `www.ogautospa.com` as well if you want www (Netlify can redirect www ↔ apex).
3. Netlify will show DNS instructions. For the simplest path, **use Netlify DNS**:
   - At your current registrar (Squarespace Domains for `ogautospa.com`), set the domain’s **nameservers** to the ones Netlify lists (typically four `dns1–dns4.pXX.nsone.net` / Netlify nameservers shown in the UI).
   - Wait for DNS to propagate (often minutes to a few hours; sometimes up to 48 hours).
4. In Netlify, wait until the domain shows as **DNS verified**, then enable **HTTPS** (Let’s Encrypt) — usually automatic once DNS is correct.

### If you keep DNS at Squarespace instead of Netlify nameservers

Use the **DNS records** Netlify shows for the apex (A/ALIAS/ANAME) and `www` (CNAME), not a full nameserver change. Netlify’s Domain management panel lists the exact values for your site.

## 3. After go-live checklist

- Confirm `https://ogautospa.com` loads this static site (not the old expired Squarespace site).
- Test the contact form again on the custom domain.
- Optional: in Netlify Forms, set a notification email for new submissions.
- Update Google Business / Instagram / booking links to the live URL.

## Notes

- `netlify.toml` in the repo root sets `publish = "."` and an empty build command.
- The contact form in `contact.html` is already marked for Netlify Forms (`name="contact"`, `data-netlify="true"`).
- Repo `CNAME` / HTML canonicals may still mention another hostname; align those to `ogautospa.com` when you cut over DNS so SEO URLs match the live domain.
