---
name: review-cart
description: Review My Cart in HolyWants, compare saved items, inspect spending by currency, and help the user decide what they bought and what to delete.
---

Use [the HolyWants tool contract](../../references/tools.md).

1. Call `somedaycart_summary` for an overview and `somedaycart_list_items` for the relevant items. Use `status`, `tag`, `query`, native priority `want`, or `categorySlug` filters from the request. Follow pagination for a review that covers all matches.
2. Compare titles, saved prices, tags, and notes against the user's priorities. Keep different currencies separate; do not add unlike currencies or imply saved prices are live.
3. Present a small set of concrete decisions with the item IDs resolved internally. Suggestions remain suggestions until the user has authorized their application; an explicit instruction such as "move all waiting items to want" already authorizes that edit.
4. Apply the specified decisions through `somedaycart_set_status` or `somedaycart_bulk_items` and report the actual changes. Use `expectedVersion` for individual writes when the current version is known.
5. Show the items you recommend with `somedaycart_show_items`, or call `somedaycart_show_cart` for the whole interactive cart when useful. Keep the workflow usable in clients that display tool results as text.

`bought` records that the user bought it elsewhere and moves it to the Bought list; `want` puts it back. When the user no longer wants an item, delete it: HolyWants has no pass or don’t-buy status. HolyWants has no purchase or checkout tool.

For reviews of original desire groups (В первую очередь, Хочется, Не срочно, Возможно), inspect `catalog.want` and edit that field explicitly. These groups do not imply a lifecycle status. Saved `catalog.history` can explain previous observed prices, with its source and timestamp; do not infer a new observation or a current discount from missing data.
