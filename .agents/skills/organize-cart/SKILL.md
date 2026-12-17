---
name: organize-cart
description: Organize HolyWants using tags, filtered selections, or bulk status changes and deletion. Use for cleaning up, grouping, retagging, or applying one decision to multiple saved items.
---

Use [the HolyWants tool contract](../../references/tools.md).

1. Resolve the intended selection with `somedaycart_list_items` using the user's filters. Page through all matches before claiming an action covers the full selection. Keep the item IDs from that selection.
2. Use `somedaycart_bulk_items` with at most 100 IDs per request. Supported actions are `status` with `status`, `tag` with `tag` (adds a tag), and `delete`.
3. For replacement or removal of tags, fetch the current item and call `somedaycart_update_item` with the complete intended `tags` array and `expectedVersion`. Bulk `tag` adds one tag; it does not replace the tag list.
   For native priority or category changes, use individual `somedaycart_update_item` calls with `catalog: { want: ... }` or `catalog: { categorySlug: ... }`, choosing the slug from `somedaycart_list_categories`: every account shares one list and categories cannot be created. The bulk tool has no native priority/category action. Keep lifecycle status unchanged unless requested.
4. Apply only the selection and change the user specified. If the selection is ambiguous, show enough titles to resolve it before modifying records. No extra confirmation is needed for already explicit, authorized edits.
5. Inspect every batch response. Report failures or conflicts, and never claim that failed batches succeeded. Refresh the resulting list or open `somedaycart_show_cart` if useful.

Where a bulk operation lacks per-item version checks, use individual `somedaycart_update_item` or `somedaycart_set_status` calls with current `expectedVersion` when preserving concurrent edits is important.
