# Vivan Traders — Dispatch Workspace 1.1

Independent, single-firm web dashboard and Chrome extension. The workspace provides a dispatch checklist, Seller Hub shortcuts and scheduled reminders. Verification and account selection happen directly in Flipkart Seller Hub. It does not access, collect, store or relay verification codes or passwords, or connect to the original OTC system.

## Deploy website
1. Cloudflare Dashboard → Workers & Pages → Create application → Pages → Connect to Git.
2. Select vsshegur/vivan and production branch vivan-dispatch-preview.
3. Framework preset: None. Build command: blank. Build output directory: public. Root directory: blank.
4. Save and deploy. Copy the actual HTTPS address displayed by Cloudflare (the subdomain depends on availability).
No database, secrets or environment variables are required. Checklist progress is stored locally in each browser and resets for a new local calendar day; it is not synchronized.

## Install the extension
Download the branch ZIP from GitHub, extract it, open chrome://extensions, turn on Developer mode, then Load unpacked and select the chrome-extension folder (the folder containing manifest.json). Pin the extension. Paste your deployed website HTTPS address into Dashboard URL, click Save URL, then Open dashboard. Open Seller Hub and confirm that the Vivan Traders account is active. Set reminder times (defaults 12:10 and 12:25, device local time), click Start / update, and use Test notification to check Chrome and OS notification permissions. Chrome and the computer must be running for timely reminders; sleep, shutdown and notification restrictions may delay or prevent them. Stop disables both reminders. The settings survive browser restarts. No site permissions or content scripts are used. Install separately from your existing OTC extension.

## Update
Download the new ZIP, replace the contents of the same unpacked extension folder, then click Reload on its card at chrome://extensions. Keep the folder path unchanged to retain the extension's local settings.

## Verification
Check the website at desktop and mobile widths, all checklist controls, next-reminder timestamps, start/stop, test notifications and restart persistence. Complete actual dispatch steps in Seller Hub. See tests/reminders.test.cjs for automated tests of the schedule and extension message handlers (run node --test tests/reminders.test.cjs).
