# Bitpont agent skills and plugins

For general use, [connect to hosted Bitpont MCP](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/) over **Streamable HTTP** at `https://www.bitpont.com/api/v1/mcp?catalog=full`. This selects the full catalog of 1,253 named tools. Keep approvals enabled. Listing a tool does not authorize its use.

Try asking **“Inspect the required fields for `bitpont_bridgeQuote` without requesting a quote.”** After initialization, call `tools/list`. Pass each `nextCursor` back as `cursor` until you find the exact name or run out of pages. Read `inputSchema.required` from that entry and stop. If your client truncates the list, report the gap.

[Run a public lookup](https://www.bitpont.com/help/ai-agents/#agent-try) or [compare SOL to USDC on Bitpont](https://www.bitpont.com/swap/sol/usdc/) without installing a plugin. Reuse an existing compatible connection. Check its URL before adding another server.

## Download one skill

Start with [bridge discovery](https://raw.githubusercontent.com/bitpont/agent-skills/main/downloads/bitpont-bridge-discovery.zip) to inspect a schema without requesting a quote. Each ZIP contains one skill folder with Markdown instructions and a license. The token skill also includes the network reference. The ZIPs omit executable helpers and do not install an MCP connection.

| Skill and source | Download | What it uses |
| --- | --- | --- |
| [Bridge tool discovery](skills/bitpont-bridge-discovery/SKILL.md) | [Bridge ZIP](https://raw.githubusercontent.com/bitpont/agent-skills/main/downloads/bitpont-bridge-discovery.zip) | Search and inspect the hosted quote schema. |
| [Swap direction](skills/bitpont-swap-direction/SKILL.md) | [Pair ZIP](https://raw.githubusercontent.com/bitpont/agent-skills/main/downloads/bitpont-swap-direction.zip) | Read the [public pair directory](https://www.bitpont.com/api/v1/agent/discovery/swap-pairs?network=aptos). Compare both token IDs in each direction. |
| [Token identity](plugins/bitpont-networks/skills/token-identity/SKILL.md) | [Token ZIP](https://raw.githubusercontent.com/bitpont/agent-skills/main/downloads/token-identity.zip) | Check native balances, token contracts and decimals through the public API. No MCP server is installed. |
| [Jupiter Lend vault](skills/bitpont-jupiter-vault/SKILL.md) | [Earn ZIP](https://raw.githubusercontent.com/bitpont/agent-skills/main/downloads/bitpont-jupiter-vault.zip) | Match collateral and debt mints to the [Solana vault](https://www.bitpont.com/earn/solana/borrow/jupiter/1/). |
| [GMX open interest](skills/bitpont-gmx-interest/SKILL.md) | [Perps ZIP](https://raw.githubusercontent.com/bitpont/agent-skills/main/downloads/bitpont-gmx-interest.zip) | Compare exact long and short amounts from the [Arbitrum snapshot](https://www.bitpont.com/api/v1/read/gmx.markets). |
| [Solana quote preview](skills/bitpont-solana-quote/SKILL.md) | [Quote ZIP](https://raw.githubusercontent.com/bitpont/agent-skills/main/downloads/bitpont-solana-quote.zip) | Includes a curl example. A live estimate sends the pair, amount and tolerance by POST. Check current [fees](https://www.bitpont.com/fees/) before relying on a saved example. |

Review the files before installing. Use just one copy per skill. A client may send prompts and results to its model provider. A live lookup also sends the selected fields to Bitpont. Keep credentials and wallet details out of these examples.

- **Claude** supports [custom skill ZIPs](https://support.claude.com/en/articles/12512198-how-to-create-custom-skills) where enabled. For [Claude Code](https://code.claude.com/docs/en/skills), extract the selected folder under `.claude/skills/` in a trusted project.
- **[Codex](https://developers.openai.com/codex/skills), [GitHub Copilot](https://docs.github.com/en/copilot/concepts/agents/about-agent-skills) and [Cursor or Grok Build Agents Window](https://docs.grok.com/build/agents-window/skills)** can read the extracted project folder under `.agents/skills/`. For Grok Build terminal use `.grok/skills/`. Check for a path like `.agents/skills/bitpont-swap-direction/SKILL.md`.
- **[ChatGPT](https://help.openai.com/en/articles/20001066-skills-in-chatgpt)** offers skill uploads on eligible accounts. Check your workspace's file support and review requirements. Use the [ChatGPT guide](https://www.bitpont.com/ai/chatgpt/) for the connection itself.

[Choose client settings](https://github.com/bitpont/integrations/tree/main/examples/agent-connections) · [All 13 API products](https://github.com/bitpont/integrations/tree/main/examples/agent-connections#product-guides) · [SDK and agent starter kit](https://www.bitpont.com/developers/sdk/)

The full catalog lists tools directly. Check permissions separately for Cursor, Claude Code and Grok Build. The [bridge helper](skills/bitpont-bridge-discovery/SKILL.md) and goose recipe use `https://www.bitpont.com/api/v1/mcp?catalog=compact` for `bitpont_searchTools` or `bitpont_getTool`. Compact also exposes `bitpont_callTool`, a dispatcher that can perform other operations. Restrict access to the required tools. Review the exact operation and arguments every time and never allow unattended dispatch. For public market data, prefer the direct GET when available.

## Get finance guidance from hosted MCP

[Connect to Bitpont](https://www.bitpont.com/help/ai-agents/#hosted-finance) over Streamable HTTP at `https://www.bitpont.com/api/v1/mcp?catalog=full` without a product filter. After initialization, use `prompts/list`. Choose an exact name and call `prompts/get` with empty arguments for field guidance.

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

[Bitpont Networks](plugins/bitpont-networks/README.md) adds a token lookup skill that uses public GET requests without installing an MCP server. Try asking **“Which USDC entries on Arc use six decimals? Show the native balance separately and flag missing coverage.”**

[Try the public Arc API](https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:5042&q=USDC) · [20 network examples](plugins/bitpont-networks/skills/token-identity/networks.md) · [Install for Antigravity, OpenClaw, Claude Code, Codex CLI, Copilot CLI or Qwen Code](plugins/bitpont-networks/README.md#install)

In Claude Code 2.1.275 or later, use the following command inside Claude Code. [Review the lookup steps](plugins/bitpont-networks/skills/token-identity/SKILL.md) before installation.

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

These five skills use Bitpont’s hosted services for current data. No wallet, account or API key is needed. The Solana guide uses a public quote request. The three discovery helpers send fixed public requests.

| Skill | Try asking |
| --- | --- |
| [Swap direction](skills/bitpont-swap-direction/SKILL.md) | Does the first Aptos pair appear in both directions? Check the two identifiers and flag any unsearched pages. |
| [SOL to USDC preview](skills/bitpont-solana-quote/SKILL.md) | Could 1 SOL meet a 57 USDC minimum at 0.5% slippage? Show the estimated output, fee and [pair review link](https://www.bitpont.com/swap/sol/usdc/). |
| [GMX open interest](skills/bitpont-gmx-interest/SKILL.md) | Which Bitpont GMX markets have more long than short interest? Give the exact raw difference and time. |
| [Jupiter Lend vault](skills/bitpont-jupiter-vault/SKILL.md) | Verify the vault for SOL collateral and USDC debt on Solana. Return the two mints, decimal precision, vault address and [Bitpont market](https://www.bitpont.com/earn/solana/borrow/jupiter/1/) without connecting a wallet. |
| [Bridge tool discovery](skills/bitpont-bridge-discovery/SKILL.md) | What inputs and access scope does the Bitpont MCP bridge quote tool require? Only inspect its schema. |

[View the GMX API response](https://www.bitpont.com/api/v1/read/gmx.markets) · [Search bridge tools in your browser](https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/#field-example)

**Check the Jupiter vault on Bitpont.com.** Find vault `1` in the [Jupiter Lend API response](https://www.bitpont.com/api/v1/read/jupiter-lending.vaults) and match the vault address, SOL collateral and USDC debt with the [borrow market](https://www.bitpont.com/earn/solana/borrow/jupiter/1/). If using compact MCP, inspect `bitpont_read_jupiter_lending_vaults` first. The public read needs no wallet. [Browse other Solana Earn products](https://www.bitpont.com/earn/solana/) separately.

## Add a skill

Review the selected directory in [skills](skills/) first. If you already have the skill, reuse it. With the [skills CLI](https://github.com/vercel-labs/skills), list the available skills and install just the vault check in your current OpenCode project.

```sh
npx skills@1.11.0 add bitpont/agent-skills --list
npx skills@1.11.0 add bitpont/agent-skills --skill bitpont-jupiter-vault --agent opencode --project
```

The vault skill can use its public GET without MCP. For general MCP access, run `opencode mcp list` first. If Bitpont is absent and you want to add it to your user configuration, OpenCode 1.19.6 supports the following commands.

```sh
opencode mcp add bitpont --url 'https://www.bitpont.com/api/v1/mcp?catalog=full'
opencode mcp list
```

Check for one connected Bitpont server. Keep tool approvals on and try the bridge schema inspection above. The [vault check](skills/bitpont-jupiter-vault/SKILL.md) can read the public GET independently of this connection. No credentials are required. Stop if asked to sign in or approve a different operation.

For a manual install, copy the entire directory, including any `scripts` folder, to your client's skill directory. Keep the folder name unchanged. Reload the client's skills and try the corresponding prompt above.

## Test the skills and run the discovery helpers

Use Node.js 24.2 or newer and Python 3.10+ from the repository root. The download checks use Python’s standard ZIP library. To refresh the six archives after editing a skill, run `python3 -I -B downloads/package_skills.py --write` before testing. The offline suite supplies synthetic responses, including an interest difference of one raw unit and a misleading near-match in the tool catalog.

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
