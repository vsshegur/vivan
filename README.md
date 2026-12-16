# Vivan Traders — Internal Reference Center

A public read-only display for a **non-sensitive internal six-digit reference number**. Do not publish authentication OTPs, delivery authorization codes, passwords, or other confidential codes here. A server-verified PIN enables editing for 15 minutes. The code and server-generated update time are stored in Cloudflare D1. The display polls every 10 seconds and formats the time in IST. Leading zeros are supported. No default code or PIN is supplied.

## Deploy with Cloudflare Pages (Git integration)

1. Extract this ZIP and push the contents of `vivan-code-board` into the root of your GitHub repository. Keep `public`, `functions`, and `schema.sql` in that root.
2. In Cloudflare Dashboard → Workers & Pages → Create application → Pages → Connect to Git, select the repository. Framework preset: **None**; build command: leave empty; build output directory: **public**; root directory: repository root. Deploy (initial API requests may fail until configured).
3. In Cloudflare Dashboard, create a D1 database named `vivan-reference`. Open its Console and execute the SQL statements in `schema.sql` (one at a time if necessary).
4. In the Pages project's Settings → Bindings, add a D1 database binding with variable name **DB**, selecting `vivan-reference`. Configure Production, and Preview if needed.
5. In Settings → Variables and Secrets, add secret values `EDITOR_PIN` (your own 6–32 digit PIN, preferably random and longer than six digits) and `SESSION_SECRET` (a separate random string of at least 32 characters). For example, generate a random secret in PowerShell with `$bytes = New-Object byte[] 48; $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create(); $rng.GetBytes($bytes); [Convert]::ToBase64String($bytes); $rng.Dispose()` or with a cryptographic password manager. Prefer a password manager or cryptographic generator. Never commit secrets to Git.
6. Redeploy the project after applying the binding and secrets. Open the Pages URL. Unlock the editor with your PIN, select Edit code, enter a reference and save. Open another browser to check that the value and timestamp are shared.
7. Optional: add your custom domain in Pages → Custom domains.

The project uses Pages Functions, so do not use dashboard drag-and-drop static upload. Git integration or Wrangler is required for the API.

## Operational notes

- Public visitors can view and copy the number without a PIN. Only editing requires a PIN.
- The initial state is blank until an editor sets a reference. Updating the reference refreshes its timestamp, including when the same number is intentionally saved again.
- PIN verification happens on the server; it is not embedded in front-end code. Sessions use signed HttpOnly Secure SameSite cookies, expire after 15 minutes, and are invalidated if the PIN or session secret changes. Lock editor clears the current browser's session cookie.
- Login attempts are limited per IP and globally in ten-minute windows. The global limit can temporarily block legitimate editors if abused; consider additional Cloudflare access/rate-limiting controls for higher-risk deployments.
- Run `npm test` with Node.js 22 to execute the local API tests. Cloudflare deployment itself must be verified on your account.
