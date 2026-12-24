# Bitpont Networks

Check a token’s network, native status and decimal precision before building a wallet, market dashboard or bridge integration. This plugin adds one [token lookup skill](skills/token-identity/SKILL.md) and one [Bitpont MCP connection](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/). No local executable, dependency installation or API key is needed for the lookup.

**Try it in your browser.** [Open the USDC data for Arc](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:5042&q=USDC) and compare the native balance with the six-decimal contract. [Browse all 20 network examples](skills/token-identity/networks.md).

## Install

Choose one client. If you have already connected `https://www.bitpont.com/api/v1/mcp`, keep that connection and use the [skill instructions](skills/token-identity/SKILL.md) directly. Skip the marketplace command if the Bitpont marketplace is already configured.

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

Start a new session and check that the plugin is enabled. Keep tool approval prompts on. The lookup sends the selected network and token search to Bitpont. The standard catalog exposes tools directly. Compact connections use a dispatcher. Both offer operations outside this skill. Approve only the metadata requests described in the skill.

## Try a lookup

> Use Bitpont Networks to check USDC on Arc. How many exact matches came back? Show the address and decimals for each and separate native balances from contracts. Stop before requesting a quote.

On 19 December 2026, the [Arc catalog](https://www.bitpont.com/bridge/networks/evm-5042/) returned 13 exact matches, including an 18-decimal native entry and a 6-decimal contract. The list was partial. Current counts can differ. The all-zero native identifier must never be used as a transfer address.

> Find ETH to HypUSDC on Eclipse with Bitpont Networks. Show the two mint addresses, their precision and the matching Bitpont page. Do not request a price.

Compare the mints with the [Eclipse API example](https://www.bitpont.com/api/v1/agent/discovery/swap-integration?network=eclipse) and the [pair page](https://www.bitpont.com/swap/eclipse/eth/usdc/). A catalog match does not confirm a live quote or liquidity.

[API quickstart](https://www.bitpont.com/developers/quickstart/) · [Request limits](https://www.bitpont.com/developers/free-access/) · [Privacy](https://www.bitpont.com/privacy/) · [License](LICENSE)
