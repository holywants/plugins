---
name: export-cart
description: Export My Cart from HolyWants or prepare a selected cart summary for sharing. Use for exporting JSON, sharing a list, copying product links, or creating a portable snapshot of saved items.
---

Use [the HolyWants tool contract](../../references/tools.md).

1. For a full native account backup, call `somedaycart_request_account_export` with a stable UUID, then poll `somedaycart_get_account_export` for `ready`. Read every page with `somedaycart_read_account_export`, starting at sequence 0, offset 0 and following `next`. Concatenate each sequence's JSON fragments, parse that array and append its records to the named section. Combine the sections with returned metadata to produce v2 JSON. Never request or expose an OAuth token to download the contents. Report failed/expired/cancelled jobs instead of claiming a completed backup.
2. Call `somedaycart_export_items` for an item-only v1 snapshot. It excludes wishlists and account preferences. For a selected subset or a readable list, use `somedaycart_list_items` with filters and follow pagination. Include only the fields needed for the intended audience.
3. Offer or create a local artifact when the host supports files, or return a compact list in chat. Keep notes private unless the user wants them in the shared result.
4. Report the exported count and any selection filters. If a user asks to send it to someone, use a separately available communication tool only when explicitly authorized, and report the actual delivery result.

For a live public page link, read the current handle with `somedaycart_get_profile` and the server `baseUrl` with `somedaycart_show_cart`; use that public profile URL. Private and archived items stay excluded. Shared editing uses the wishlist collaboration/invitation tools described in the contract; invite, join or revoke only on the user's request. Do not invent links or claim delivery when a file was only prepared. An export is a point-in-time copy; later cart changes do not update it.

Exports can include native `catalog` metadata: desire level, category, price observations, and sticker references. Stored raster file bytes are separate from the JSON snapshot. Do not claim the export transfers uploaded assets to another deployment or creates a working asset there.
