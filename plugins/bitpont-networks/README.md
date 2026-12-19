# Bitpont Networks

Check a token’s network, native status and decimal precision before building a wallet, market dashboard or bridge integration. This plugin adds one [token lookup skill](skills/token-identity/SKILL.md) and one [Bitpont MCP connection](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/). No local executable, dependency installation or API key is needed for the lookup.

**Try it in your browser.** [Open the USDC data for Arc](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:5042&q=USDC) and compare the native balance with the six-decimal contract. [Browse all 20 network examples](skills/token-identity/networks.md).

## Install

Choose one client. If you have already connected `https://www.bitpont.com/api/v1/mcp`, keep that connection and use the [skill instructions](skills/token-identity/SKILL.md) directly. Skip the marketplace command if the Bitpont marketplace is already configured.

### Antigravity CLI

Run `agy plugin list` and `agy mcp list` first. If you already have this plugin or a Bitpont connection, reuse it. Otherwise review the [plugin](https://github.com/bitpont/agent-skills/blob/main/plugins/bitpont-networks/.antigravity-plugin/plugin.json), [MCP configuration](mcp_config.json) and [skill](skills/token-identity/SKILL.md), then install from the Bitpont repository.

```sh
agy plugin install https://github.com/bitpont/agent-skills/tree/main/plugins/bitpont-networks
agy plugin list --json
```

Look for one enabled `bitpont-networks` plugin containing `token-identity` and one `bitpont` MCP server. Antigravity CLI 1.6.1 lists the bundled server under the plugin. If the skill appears alone, check the plugin version and source before adding any other connection. In the app, review the tools with `/mcp`. To remove the plugin, run `agy plugin uninstall bitpont-networks`.

### OpenClaw

Check `openclaw plugins list` and `openclaw mcp list` for an existing setup first. If absent, inspect the [marketplace entry](https://github.com/bitpont/agent-skills/blob/main/.claude-plugin/marketplace.json) and [plugin manifest](https://github.com/bitpont/agent-skills/blob/main/plugins/bitpont-networks/.claude-plugin/plugin.json). This install uses Bitpont’s GitHub repository. OpenClaw asks you to review the external source and the skill and server it provides.

```sh
openclaw plugins marketplace list bitpont/agent-skills
openclaw plugins install bitpont-networks --marketplace bitpont/agent-skills
openclaw plugins inspect bitpont-networks --json
openclaw skills info token-identity --json
```

Check for an enabled plugin with one MCP server called `bitpont` and an eligible skill. Start a fresh session after the Gateway loads the plugin. OpenClaw 2026.12.16 can leave plugin servers out of `openclaw mcp list`. Check the plugin before creating another server.

> Look up USDC on Mantle using Bitpont Networks. Which symbol matches exactly? Report the address, decimals, freshness and any missing coverage. Stop before requesting a quote.

Compare the result with [Bitpont’s public API](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:5000&q=USDC) and [Mantle bridge page](https://www.bitpont.com/bridge/networks/evm-5000/). The 19 December 2026 test returned both USDC and axlUSDC. Only USDC matched exactly. Coverage was partial and the observation time was unknown.

### Claude Code

Run in a terminal.

```sh
claude plugin marketplace add bitpont/agent-skills
claude plugin install bitpont-networks@bitpont
claude plugin details bitpont-networks@bitpont
```

### Codex CLI

```sh
codex plugin marketplace add bitpont/agent-skills
codex plugin add bitpont-networks@bitpont
codex plugin list
```

### GitHub Copilot CLI

```sh
copilot plugin marketplace add bitpont/agent-skills
copilot plugin install bitpont-networks@bitpont
copilot plugin list
```

### Qwen Code

Run `qwen mcp list` first. If Bitpont is absent, install just the Networks plugin from GitHub. Review the skill and the hosted server URL when prompted.

```sh
qwen extensions install bitpont/agent-skills:bitpont-networks
qwen extensions list
qwen mcp list
```

Check for the `token-identity` skill and a connected `bitpont` server at `https://www.bitpont.com/api/v1/mcp`. To remove this extension and its MCP configuration, run `qwen extensions uninstall bitpont-networks`. These commands were tested with Qwen Code 0.30.6.

### After installation

Start a new session and check that the plugin is enabled. Keep tool approval prompts on. The lookup sends the selected network and token search to Bitpont. The hosted server also exposes tools outside this skill through its dispatcher. Approve only the metadata requests described in the skill.

## Try a lookup

> Use Bitpont Networks to check USDC on Arc. How many exact matches came back? Show the address and decimals for each and separate native balances from contracts. Stop before requesting a quote.

On 19 December 2026, the [Arc catalog](https://www.bitpont.com/bridge/networks/evm-5042/) returned 13 exact matches, including an 18-decimal native entry and a 6-decimal contract. The list was partial. Current counts can differ. The all-zero native identifier must never be used as a transfer address.

> Find ETH to HypUSDC on Eclipse with Bitpont Networks. Show the two mint addresses, their precision and the matching Bitpont page. Do not request a price.

Compare the mints with the [Eclipse API example](https://www.bitpont.com/api/v1/agent/discovery/swap-integration?network=eclipse) and the [pair page](https://www.bitpont.com/swap/eclipse/eth/usdc/). A catalog match does not confirm a live quote or liquidity.

[API quickstart](https://www.bitpont.com/developers/quickstart/) · [Request limits](https://www.bitpont.com/developers/free-access/) · [Privacy](https://www.bitpont.com/privacy/) · [License](LICENSE)
