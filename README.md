# Vivan Traders — Dispatch Workspace (preview)

This separate Vivan Traders workspace is a navigation and reminder-only alternative, not a dispatch-code relay. It does not read, store, transmit, or automatically enter verification codes or passwords. Complete verification directly in the authorized seller portal. No connection to the original OTC database or website.

## Cloudflare Pages
Connect vsshegur/vivan, choose branch vivan-dispatch-preview, framework None, leave build command blank, and set output directory to public. No database or secrets are required for this preview.

## Chrome extension
Download this branch as ZIP, extract it, then open chrome://extensions and use Developer mode → Load unpacked → chrome-extension. Install alongside the existing extension, not in place of it. The extension can open the Flipkart seller portal and schedule two optional daily reminders at 12:10 and 12:25 local time by default. The times are configurable. Reminders notify you rather than performing account actions. Use the portal's own account selector to confirm the Vivan Traders account.
