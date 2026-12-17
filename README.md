# HolyWants MCP Plugins & Agent Skills

Official public plugin packages, Agent Skills, and MCP Registry manifests for **[HolyWants](https://holywants.com)** — your free universal wishlist for AI agents.

## Live Remote MCP Servers

| Server | Streamable HTTP Endpoint | Auth | Tools | Server Card |
| --- | --- | --- | --- | --- |
| **HolyWants** (Personal Wishlist + MCP Apps UI) | `https://holywants.com/mcp` | OAuth 2.1 + PKCE (DCR & CIMD) | Save links from any store or social video, organize wishlists, check price watches on supported stores (IKEA España and Pakt), browse friends' public pages, reserve gifts, interactive MCP Apps cards | `https://holywants.com/mcp/server-card` |
| **HolyWants Catalog** (Curated Gift Guides & Deals) | `https://holywants.com/mcp/catalog` | None (zero-auth, read-only) | 3 read-only tools across curated gift guides, design picks, and verified deals | `https://holywants.com/mcp/catalog/server-card` |

HolyWants is free today on the web and Chrome. It is not a store and never places orders or processes payments.

## Quick Connect

### Claude (Web, Desktop, Mobile & Claude Code)
- **Claude app / claude.ai:** open [Add HolyWants to Claude](https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=HolyWants&connectorUrl=https%3A%2F%2Fholywants.com%2Fmcp)
- **Claude Code CLI:**
  ```sh
  claude mcp add --transport http holywants https://holywants.com/mcp
  # Or zero-auth curated catalog only:
  claude mcp add --transport http holywants-catalog https://holywants.com/mcp/catalog
  ```
- **Claude Plugin Marketplace:**
  ```text
  /plugin marketplace add holywants/plugins
  /plugin install somedaycart@somedaycart
  /plugin install somedaycart-catalog@somedaycart
  ```

### ChatGPT & Codex
- **ChatGPT:** open `chatgpt.com/plugins` → **+** → **Add custom MCP server** → `https://holywants.com/mcp` → **OAuth**.
- **Codex CLI:**
  ```sh
  codex mcp add holywants --url https://holywants.com/mcp
  codex mcp login holywants
  ```

### Grok, Grok Build & Grok Bot
- **Grok Connectors:** open `grok.com/connectors` → **New Connector → Custom** → `https://holywants.com/mcp` (or `https://holywants.com/mcp/catalog` for zero-auth gift guides).
- **Grok Bot / Grok Build plugin:** ships `.grok-plugin/plugin.json`, `.mcp.json`, and 5 reusable `SKILL.md` workflows at the repo root and under `plugins/somedaycart/`. Give a Grok Bot this repository URL (`https://github.com/holywants/plugins`) or install from the xAI plugin marketplace.

### Cursor & VS Code
- Add to `~/.cursor/mcp.json` or `.cursor/mcp.json` (for Cursor's 40-tool limit, `holywants-catalog` exposes 3 read-only tools):
  ```json
  {
    "mcpServers": {
      "holywants-catalog": {
        "url": "https://holywants.com/mcp/catalog"
      }
    }
  }
  ```

### Agent Skills (`skills.sh`, OpenBot, OpenClaw)
```sh
npx skills add holywants/plugins
```

## Repository Contents

- [`plugins/somedaycart/`](plugins/somedaycart/) — Agent Plugins 1.0.0 package, OAuth MCP config, Official MCP Registry `server.json` (`com.holywants/holywants`), `.grok-plugin/plugin.json`, `.claude-plugin/plugin.json`, and 5 reusable skills.
- [`plugins/somedaycart-catalog/`](plugins/somedaycart-catalog/) — Zero-auth read-only curated catalog package, `server.json` (`com.holywants/holywants-catalog`), `.grok-plugin/plugin.json`, `.claude-plugin/plugin.json`, and `.cursor-plugin/plugin.json`.
- [`.grok-plugin/plugin.json`](.grok-plugin/plugin.json) & [`.mcp.json`](.mcp.json) — Root Grok Bot / Grok Build plugin manifest and remote MCP wiring.
- [`.agents/skills/`](.agents/skills/) — Reusable `SKILL.md` agent workflows.
- [`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json) & [`.agents/plugins/marketplace.json`](.agents/plugins/marketplace.json) — Marketplace catalogs.

## Links

- Setup guide: https://holywants.com/agent (Markdown: https://holywants.com/agent.md)
- Curated ideas: https://holywants.com/explore
- Privacy policy: https://holywants.com/privacy
- Terms of service: https://holywants.com/terms
- Support: https://holywants.com/support (`hello@holywants.com`)
