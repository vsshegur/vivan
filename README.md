# Vivan Traders OTC Center

Independent single-firm Cloudflare Pages + D1 app.

Deploy as a new Pages project named `vivan` (expected origin `https://vivan.pages.dev`). Framework preset: None; build command: blank; output directory: `public`.

Create a separate D1 database `vivan-otc` and bind it as `OTC_DB`. Set encrypted secrets `ADMIN_PIN` (unique, preferably long) and `SESSION_SECRET` (separate random secret of at least 32 characters). Configure rate limiting on `/api/auth`. Redeploy after adding bindings and secrets. Never reuse the original OTC database or PIN.

The dashboard preserves the original layout with one Vivan Traders card. Reading and writing dispatch codes require authentication. No codes, credentials, or existing firm data are migrated. The accompanying Chrome extension is provided separately as a ZIP. It targets the Vivan Pages origin and requires the correct Vivan Seller Hub account name and editor PIN to be configured.
