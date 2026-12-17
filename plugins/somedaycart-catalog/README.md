# HolyWants Catalog (zero-auth MCP)

Read-only MCP bundle for browsing and searching HolyWants’s curated gift guides, design catalogs, and verified deals without OAuth sign-in.

- **Endpoint:** `https://holywants.com/mcp/catalog` (Streamable HTTP `POST`)
- **Server Card:** `https://holywants.com/mcp/catalog/server-card`
- **Privacy Policy:** https://holywants.com/privacy
- **Tools:**
  - `somedaycart_list_curated_catalogs` — list live catalogs with previews and `/ideas/<slug>` URLs
  - `somedaycart_get_curated_catalog` — page through up to 20 products of one catalog by slug
  - `somedaycart_search_curated_catalogs` — filter curated products by keyword, tag, category, region, or price (max 20 per call)

## Connect in Claude Code

Add the remote MCP server directly:

```sh
claude mcp add --transport http somedaycart-catalog https://holywants.com/mcp/catalog
```

Or install from this repository's Claude marketplace:

```text
/plugin marketplace add holywants/plugins
/plugin install somedaycart-catalog@somedaycart
```

For personal wishlist saving and management, use the authenticated plugin in [`plugins/somedaycart/`](../somedaycart/).
