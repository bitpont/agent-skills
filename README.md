# Bitpont agent skills and plugins

[Connect to hosted Bitpont MCP](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/) to check a swap estimate, read GMX markets or inspect bridge tools. Choose **Streamable HTTP** and enter `https://www.bitpont.com/api/v1/mcp`. Keep tool approvals enabled.

[Run a public lookup](https://www.bitpont.com/help/ai-agents/#agent-try) or [compare SOL to USDC on Bitpont](https://www.bitpont.com/swap/sol/usdc/) without installing a plugin. If your client already has a Bitpont connection, reuse it.

## Get finance guidance from hosted MCP

[Connect to Bitpont](https://www.bitpont.com/help/ai-agents/#hosted-finance) over Streamable HTTP at `https://www.bitpont.com/api/v1/mcp` without a product filter. After initialization, use `prompts/list`. Choose an exact name and call `prompts/get` with empty arguments for field guidance.

```json
{"method":"prompts/get","params":{"name":"bitpont_check_funding","arguments":{}}}
```

| Prompt | What to check |
| --- | --- |
| `bitpont_check_funding` | Match native USDC to the receiving network and contract or mint. Verify recipient acceptance separately. |
| `bitpont_payment_readiness` | Check spendable USDC, native gas, reserves, unsettled obligations and fees. |
| `bitpont_compare_costs` | Compare minimum proceeds and excluded costs for comparable Ethereum, Base or Arbitrum quotes. Count each fee once. |
| `bitpont_transaction_recovery` | Reconcile an existing attempt against its original execution record before considering a retry. |

These prompts return instructions. They cannot verify a payment, authorize a trade or retry an execution. Keep credentials, signatures and private records out of prompt arguments.

## Check a token in Claude Code, Codex CLI, GitHub Copilot CLI or Qwen Code

[Bitpont Networks](plugins/bitpont-networks/README.md) connects your client to the hosted MCP server and adds a token lookup skill. Try asking **“Which USDC entries on Arc use six decimals? Show the native balance separately and flag missing coverage.”**

[Try the public Arc API](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:5042&q=USDC) · [20 network examples](plugins/bitpont-networks/skills/token-identity/networks.md) · [Install for Antigravity, OpenClaw, Claude Code, Codex CLI, Copilot CLI or Qwen Code](plugins/bitpont-networks/README.md#install)

In Claude Code 2.1.275 or later, use the following command inside Claude Code. If Bitpont MCP is already connected, use the [lookup instructions](plugins/bitpont-networks/skills/token-identity/SKILL.md) with that connection instead.

```text
/plugin install bitpont-networks --marketplace bitpont/agent-skills
```

## Compare swap and bridge amount units in goose

A wallet that sends 1.25 tokens with six decimals uses different strings for the two quote APIs. The [goose recipe](recipes/quote-units.json) reads the live schemas for `bitpont_swapNetworkQuote` and `bitpont_bridgeQuote` through [Bitpont MCP](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/). It exposes only `bitpont_getTool` from Bitpont. It does not request a quote or need a wallet.

With [goose CLI](https://goose-docs.ai/docs/guides/recipes/recipe-reference/) and a model configured, review the file and run this command from the repository root. The recipe includes its own connection. Skip adding a separate extension.

```sh
goose run --recipe recipes/quote-units.json --no-session
```

Check the output against the current schemas. The [direct swap](https://www.bitpont.com/developers/swap-networks/) uses `"1.25"` in token units. The [bridge](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/#field-example) uses `"1250000"` in integer base units. Always confirm source token precision and chain-specific requirements before building a request.

## Preview a swap in Hermes Agent

[![Bitpont swap quotes for SOL and USDC](plugins/bitpont/docs/quotes.webp)](plugins/bitpont/README.md)

Ask **“Quote 10 USDC to SOL with Bitpont. Show the minimum, fee and review link.”** The [Hermes plugin](plugins/bitpont/README.md) sends the token pair, trade size and slippage to Bitpont. It returns an estimate and a link to review a fresh quote. It cannot access a wallet or execute a trade.

```sh
hermes plugins install "bitpont/agent-skills#plugins/bitpont"
```

[Open USDC to SOL on Bitpont](https://www.bitpont.com/swap/usdc/sol/) and enter 10 USDC to compare a fresh estimate. The link carries only the pair. Check the [fees](https://www.bitpont.com/fees/) before wallet approval.

[Hermes installation, permissions and examples](plugins/bitpont/README.md)

## Read-only skills

These four skills use Bitpont’s hosted services for current data. No wallet, account or API key is needed. The Solana guide uses a public quote request. The three discovery helpers send fixed public requests.

| Skill | Try asking |
| --- | --- |
| [SOL to USDC preview](skills/bitpont-solana-quote/SKILL.md) | Could 1 SOL meet a 57 USDC minimum at 0.5% slippage? Show the estimated output, fee and [pair review link](https://www.bitpont.com/swap/sol/usdc/). |
| [GMX open interest](skills/bitpont-gmx-interest/SKILL.md) | Which Bitpont GMX markets have more long than short interest? Give the exact raw difference and time. |
| [Jupiter Lend vault](skills/bitpont-jupiter-vault/SKILL.md) | Verify the vault for SOL collateral and USDC debt on Solana. Return the two mints, decimal precision, vault address and [Bitpont market](https://www.bitpont.com/earn/solana/borrow/jupiter/1/) without connecting a wallet. |
| [Bridge tool discovery](skills/bitpont-bridge-discovery/SKILL.md) | What inputs and access scope does the Bitpont MCP bridge quote tool require? Only inspect its schema. |

[View the GMX API response](https://www.bitpont.com/api/v1/read/gmx.markets) · [Search bridge tools in your browser](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/#field-example)

**Check the Jupiter vault on Bitpont.com.** Find vault `1` in the [Jupiter Lend API response](https://www.bitpont.com/api/v1/read/jupiter-lending.vaults) and match the vault address, SOL collateral and USDC debt with the [borrow market](https://www.bitpont.com/earn/solana/borrow/jupiter/1/). In hosted MCP, inspect `bitpont_read_jupiter_lending_vaults` first. The public read needs no wallet. [Browse other Solana Earn products](https://www.bitpont.com/earn/solana/) separately.

## Add a skill

Review the selected directory in [skills](skills/) first. If you already have the skill, reuse it. With the [skills CLI](https://github.com/vercel-labs/skills), list the available skills and install just the vault check in your current OpenCode project.

```sh
npx skills@1.11.0 add bitpont/agent-skills --list
npx skills@1.11.0 add bitpont/agent-skills --skill bitpont-jupiter-vault --agent opencode --project
```

Start with the hosted Bitpont MCP server. Run `opencode mcp list` first. If Bitpont is absent and you want to add it to your user configuration, OpenCode 1.19.6 supports the following commands.

```sh
opencode mcp add bitpont --url https://www.bitpont.com/api/v1/mcp
opencode mcp list
```

Check for one connected Bitpont server. Keep tool approvals on and follow the [vault skill’s read-only instructions](skills/bitpont-jupiter-vault/SKILL.md). No credentials are required for this lookup. Stop if asked to sign in or approve a different operation.

For a manual install, copy the entire directory, including any `scripts` folder, to your client's skill directory. Keep the folder name unchanged. Reload the client's skills and try the corresponding prompt above.

## Test the skills and run the discovery helpers

Use Node.js 24.2 or newer from the repository root. No package installation is required. The offline suite supplies synthetic responses, including an interest difference of one raw unit and a misleading near-match in the tool catalog.

```sh
node --test
```

To make live public reads, choose one command.

```sh
node skills/bitpont-gmx-interest/scripts/read.mjs --live
node skills/bitpont-bridge-discovery/scripts/inspect.mjs --live
node skills/bitpont-jupiter-vault/scripts/check.mjs --live
```

The first helper returns raw integer strings, observation time and market addresses. The second uses the hosted [MCP catalog](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/) to look up metadata and stops before requesting a quote. The third checks the Solana vault address and both token identities before linking to the market. All three stop on errors without retrying.

[First contribution](CONTRIBUTING.md#a-first-contribution) · [License](LICENSE) · [Security](SECURITY.md)
