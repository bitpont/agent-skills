---
name: bitpont-bridge-discovery
description: Inspect the Bitpont MCP bridge quote tool's required inputs and public access. Use for capability discovery without requesting a quote or preparing a transfer.
---

# Inspect the bridge quote contract

Run `node scripts/inspect.mjs --live` from this skill directory with Node.js 24.2 or newer. It reads the hosted default catalog. Use an existing MCP client instead when the user asks about a specific connection or wants the full schema.

1. On the [default MCP connection](https://www.bitpont.com/developers/agent-connections/), initialize and call `tools/list`. Look for `bitpont_searchTools` and `bitpont_getTool`. A focused or full catalog can differ. If it lists `bitpont_bridgeQuote` directly, read that entry's schema and state which metadata is absent.
2. In the default catalog call `bitpont_searchTools` with `{"query":"bridgeQuote"}`. Inspect the names in `structuredContent.tools`. Require an exact `bitpont_bridgeQuote` match before calling `bitpont_getTool` with `{"name":"bitpont_bridgeQuote"}`. Stop on a missing match or failed tool result.
3. Report the exact name, `scope`, `publicAccess` and `inputSchema.required`. Flag a scope differing from `quotes:read`. Explain that `oneOf` variants may impose more restrictions, including chain-specific amounts. Use the actual schema before describing individual variants.
4. Stop after inspection. Public access says nothing about a specific route or wallet authorization. Never invoke the quote tool or `bitpont_callTool` for this task.

The helper expects JSON responses from Bitpont's compact catalog. If the transport changes, report the limitation or switch to a compatible MCP client. On rate limiting, report the delay and stop.

Example request — “Can I inspect the required bridge quote fields without sharing an address? Show the access scope too.”
