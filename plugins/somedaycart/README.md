# HolyWants plugin

A portable Agent Plugins 1.0.0 package for an authenticated HolyWants MCP server. It bundles five workflows, install icons, a Streamable HTTP connection, and generated Codex compatibility manifests. The interactive cart comes from the MCP server and renders in compatible MCP Apps hosts.

## Configure

The default endpoint is `https://holywants.com/mcp`. The hosted app needs its managed Convex backend and Better Auth configured. For another deployment, set its real HTTPS endpoint:

```sh
node scripts/configure.mjs https://YOUR_DEPLOYMENT_HOST/mcp
node scripts/validate.mjs
node --test scripts/configure.test.mjs
```

Replace `YOUR_DEPLOYMENT_HOST` before running the command. The configurator rejects remote HTTP URLs, embedded credentials, query strings, and fragments. Users authenticate through their host's MCP OAuth flow. The package contains no tokens or client secrets.

For explicit local development, run HolyWants on the same machine as the Codex client and configure `node scripts/configure.mjs http://127.0.0.1:3000/mcp`. A cloud machine's localhost is separate from your desktop's localhost.

`plugin.json` and `mcp.json` are canonical. Run `node scripts/configure.mjs --sync` after changing canonical metadata to regenerate `.codex-plugin/plugin.json` and `.mcp.json`. Older hosts read the compatibility files; portable hosts use the root manifests.

## Install locally

Put this folder under `plugins/somedaycart` in a marketplace root. Add the following `.agents/plugins/marketplace.json` at that root, or use the marketplace already supplied with the HolyWants repository:

```json
{
  "name": "somedaycart-local",
  "interface": { "displayName": "HolyWants" },
  "plugins": [{
    "name": "somedaycart",
    "source": { "source": "local", "path": "./plugins/somedaycart" },
    "policy": { "installation": "AVAILABLE", "authentication": "ON_INSTALL" },
    "category": "Shopping"
  }]
}
```

The path resolves from the marketplace root, not from its `.agents/plugins` directory. Register that root with `codex plugin marketplace add /ABSOLUTE/MARKETPLACE_ROOT`. Restart the desktop app, install HolyWants from the local source in its Plugins Directory, connect the account, and start a new chat. Local installs are cached, so refresh or reinstall after changing this package.

Try: “Save this product to my HolyWants,” “Show my waiting items,” or “Export My Cart.” See [the exact tool contract](references/tools.md) for supported actions. Sharing includes a public page and portable item exports. Catalog settings, currencies/rates, quick capture, wishlists, price watches and gift reservations use the same server operations as the website. Profiles, photo galleries, GIF search, resumable image uploads, full native export pages and import lookup are available through MCP too. Public profile edits require the separate `profile:write` OAuth permission in addition to item write; existing catalog-only connections retain their previous authority. See `docs/AGENT-PARITY-COMPLETION-2026-10-19.md` for validation and release limits.

For “Clean up its title,” the plugin starts the title processing tool with the current item version and a stable idempotency key, then checks the returned job until it completes, reporting conflicts or failures. Photos are kept as saved: there is no background removal. Server processing goes through Vercel AI Gateway with Anthropic BYOK; a ChatGPT/Codex subscription or website identity sign-in does not fund these requests. The plugin's [HolyWants skill](skills/somedaycart/SKILL.md#process-a-saved-image-or-title) explains recovery and polling without starting duplicate paid work.

The server uses Anthropic BYOK through Vercel AI Gateway for title normalization, category classification and photo review, defaulting to `anthropic/claude-haiku-5.5`. Configure `ANTHROPIC_API_KEY` in server secrets; `SOMEDAYCART_AI_TEXT_MODEL` can select another supported Claude model. Credentials belong in server deployment configuration, never in this plugin. Text/vision routes only to Anthropic. Gateway may use its own Anthropic credentials if BYOK fails, billing Gateway credits; application retries are disabled. All requests also require Gateway authentication via `AI_GATEWAY_API_KEY` or deployment OIDC.

For hosted OpenAI registration, connect a real HTTPS MCP server in ChatGPT developer mode, obtain its actual `plugin_asdk_app...` technical ID, and use `@plugin-creator`/`$plugin-creator` to wire its registered mapping. This package does not invent an app ID or include an empty `.app.json`. Follow the repository's `docs/PLUGIN.md` for deployment and host details.

## Package checks

The Node validator checks manifests, compatibility synchronization, endpoint semantics, assets, and skill references without network access. The optional `python3 scripts/validate-schema.py` check uses the bundled official JSON schemas and requires Python `jsonschema`. Their source revision and upstream license are recorded in `scripts/schemas/`.

Install and host behavior depends on the client surface. Codex's Streamable HTTP MCP tools and OAuth are documented; a native iframe requires the host's MCP Apps rendering support. The same tools remain useful when no component is rendered.

The processing map is a local developer tool. It is not available through the production app or MCP. Developers collect sanitized server logs and benchmark traces locally.
