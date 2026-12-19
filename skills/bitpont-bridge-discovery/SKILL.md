---
name: bitpont-bridge-discovery
description: Inspect the Bitpont MCP bridge quote tool's required inputs and public access. Use for capability discovery without requesting a quote or preparing a transfer.
license: Bitpont public integration materials license
---

# Inspect the bridge quote contract

For a default catalog summary, if `scripts/inspect.mjs` is present and Node.js 24.2 or newer is available, run `node scripts/inspect.mjs --live` from this skill directory to inspect the hosted default catalog. Report the helper result, flag any scope other than `quotes:read` and stop after inspection.

If the helper or runtime is missing, or the user requests a specific connection or the full schema, use an existing MCP client. Use the connection the user selected. If no compatible connection is available, share the [Bitpont setup guide](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/) and stop. Never download a replacement script.

For manual setup, choose **Streamable HTTP** and enter `https://www.bitpont.com/api/v1/mcp`. Keep tool approvals enabled. This inspection needs no API key or wallet.

1. On the [default MCP connection](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/), initialize and call `tools/list`. Look for `bitpont_searchTools` and `bitpont_getTool`. A focused or full catalog can differ. If it lists `bitpont_bridgeQuote` directly, read that entry's schema and state which metadata is absent.
2. In the default catalog call `bitpont_searchTools` with `{"query":"bridgeQuote"}`. Inspect the names in `structuredContent.tools`. Require an exact `bitpont_bridgeQuote` match before calling `bitpont_getTool` with `{"name":"bitpont_bridgeQuote"}`. Stop on a missing match or failed tool result.
3. Report the exact name, `scope`, `publicAccess` and `inputSchema.required`. Flag a scope differing from `quotes:read`. Explain that `oneOf` variants may impose more restrictions, including chain-specific amounts. Use the actual schema before describing individual variants.
4. Stop after inspection. Public access says nothing about a specific route or wallet authorization. Never invoke the quote tool or `bitpont_callTool` for this task.

The helper expects JSON responses from Bitpont's compact catalog. If the transport changes, report the limitation or switch to a compatible MCP client. On rate limiting, report the delay and stop.

Example request — “Can I inspect the required bridge quote fields without sharing an address? Show the access scope too.”

## License

Bitpont publishes the first-party code, examples and documentation in this
repository as public integration materials under the terms below.
Source: https://www.bitpont.com/terms/#developer-license

Public integration materials license

Copyright © 2026 Bitpont. These permissions apply only to the first-party SDK, declarations, examples and API documentation expressly published through Bitpont’s public downloads.

You may use, copy, modify and distribute those integration materials as needed to develop, operate and distribute integrations with the Bitpont API, including commercial applications, without an additional copyright-license fee. Retain this notice with substantial copies and identify material modifications. API access, usage limits and separately agreed commercial charges still apply; this is not a promise of free or uninterrupted API service.

You retain rights in your independently created code. This license does not require you to publish it or transfer it to LIMIT SRL. It grants no rights to Bitpont’s proprietary backend, a white-label copy of the application, or its branding as your own. Third-party licenses and mandatory rights remain unaffected.

To the extent permitted by law, these integration materials are supplied as-is, without a warranty of fitness or continuous availability. Nothing excludes liability or remedies that cannot lawfully be excluded.
