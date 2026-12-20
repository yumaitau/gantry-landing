# Gantry Landing Site (`gantry.yumait.au`)

Public marketing website and Turnstile-protected enquiry backend for **Gantry by Yuma IT** — the sovereign pure-Rust Zero Trust File Protection, Deep CDR, and Cross-Domain Platform.

- **Live site:** https://gantry.yumait.au
- **Knowledge Centre (Docs):** https://gantry.yumait.au/docs
- **Product repository:** https://github.com/yumaitau/gantry

## Stack

- **Marketing Site & Knowledge Centre:** Multi-page Vite app (`index.html` + `docs/index.html`, `docs/docs-data.js`, `docs/docs-app.js`, `docs/docs.css`, `public/screenshots/*`) with unified `IBM Plex Sans` typography, instant `⌘K` documentation search, Copy-as-Markdown, and print/PDF export.
- **Backend:** Cloudflare Worker (`src/index.ts`, configured via `cloudflare.config.ts`) providing:
  - `GET /api/enquiry/config` — Turnstile site key & public metadata
  - `POST /api/enquiry` — Cloudflare Turnstile verification, origin/rate-limit checks, and Cloudflare Email Sending (`gantry@yumait.au` → `hello@yumait.com.au`)
- **Security Headers:** `public/_headers` (strict CSP, HSTS, `X-Frame-Options: DENY`, `Referrer-Policy`)

## Development & Deployment

```bash
npm install
npm run dev
```

Deploy to Yuma IT Cloudflare (`gantry-marketing` Worker on `gantry.yumait.au`):

```bash
cf-vault ./node_modules/.bin/cf deploy
```

> `TURNSTILE_SECRET_KEY` is stored exclusively as a Cloudflare Worker secret and is never committed to this repository.
