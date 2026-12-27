# Bitpont Networks

Compare a local token list with public Bitpont data. The [token lookup skill](skills/token-identity/SKILL.md) checks network identifiers, native status and decimals without installing a server, running local code or requesting credentials.

**Try it in your browser.** [Open the USDC data for Arc](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:5042&q=USDC) and compare the native balance with the six-decimal contract. [Browse all 20 network examples](skills/token-identity/networks.md).

## Install

Choose one client. Skip the marketplace command if the Bitpont marketplace is already configured.

**Upgrading from a version that bundled MCP?** This version adds only the skill. Check your client for any previous server registration and review its permissions separately. Updating a plugin does not revoke a connection configured elsewhere. The [hosted MCP guide](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/) covers optional integrations, including operations outside this lookup.

### Antigravity CLI

Review the [plugin](.antigravity-plugin/plugin.json) and [skill](skills/token-identity/SKILL.md) before installation.

```sh
agy plugin install https://github.com/bitpont/agent-skills/tree/main/plugins/bitpont-networks
agy plugin list --json
```

Look for one enabled `bitpont-networks` plugin containing `token-identity`. To remove the plugin, run `agy plugin uninstall bitpont-networks`.

### OpenClaw

Check `openclaw plugins list` first. Review the [marketplace entry](https://github.com/bitpont/agent-skills/blob/main/.claude-plugin/marketplace.json) and [plugin manifest](.claude-plugin/plugin.json).

```sh
openclaw plugins marketplace list bitpont/agent-skills
openclaw plugins install bitpont-networks --marketplace bitpont/agent-skills
openclaw plugins inspect bitpont-networks --json
openclaw skills info token-identity --json
```

Check for an enabled plugin and an eligible skill. Start a fresh session after the Gateway loads the plugin.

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

Review the skill when prompted.

```sh
qwen extensions install bitpont/agent-skills:bitpont-networks
qwen extensions list
```

Check for the `token-identity` skill. To remove the extension, run `qwen extensions uninstall bitpont-networks`.

### After installation

Start a new session. Allow only the public GET for the requested network and token. If your client cannot read a URL, open the API example in a browser and supply the public response. Keep local lists private.

## Try a lookup

> Use Bitpont Networks to check USDC on Arc. How many exact matches came back? Show the address and decimals for each and separate native balances from contracts. Stop before requesting a quote.

On 19 December 2026, the [Arc catalog](https://www.bitpont.com/bridge/networks/evm-5042/) returned 13 exact matches, including an 18-decimal native entry and a 6-decimal contract. The list was partial. Current counts can differ. The all-zero native identifier must never be used as a transfer address.

> Find ETH to HypUSDC on Eclipse with Bitpont Networks. Show the two mint addresses, their precision and the matching Bitpont page. Do not request a price.

Compare both mints in the [Eclipse pair directory](https://www.bitpont.com/api/v1/agent/discovery/swap-pairs?network=eclipse) with the [pair page](https://www.bitpont.com/swap/eclipse/eth/usdc/). A match cannot confirm liquidity or a live quote.

[API quickstart](https://www.bitpont.com/developers/quickstart/) · [Request limits](https://www.bitpont.com/developers/free-access/) · [Privacy](https://www.bitpont.com/privacy/) · [License](LICENSE)
