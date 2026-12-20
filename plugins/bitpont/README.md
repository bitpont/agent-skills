# Bitpont for Hermes Agent

![Bitpont swap quotes for SOL and USDC](docs/quotes.webp)

Ask Hermes for a [SOL to USDC](https://www.bitpont.com/swap/sol/usdc/) or [USDC to SOL](https://www.bitpont.com/swap/usdc/sol/) estimate on Solana. You get the expected output, quoted minimum, Bitpont fee and a link to review the pair. No API key, wallet or extra Python packages are needed.

## Install

Review the [plugin code](__init__.py) and the network disclosure below. With [Hermes Agent](https://github.com/NousResearch/hermes-agent) 0.23.0 or later, run

```sh
hermes plugins install "bitpont/agent-skills#plugins/bitpont"
```

Review the install prompt and enable the plugin if you want to use it. If you installed it disabled, run `hermes plugins enable bitpont`. Start a new chat and try either prompt.

> Quote 0.125 SOL to USDC with Bitpont. Show the minimum and the fee in its original token.

> How much SOL does a Bitpont quote for 10 USDC show? Include the fee source and a link to review the pair.

## Read the quote

The tool `bitpont_solana_quote` takes exactly two arguments.

```json
{"sell":"USDC","amount":"10"}
```

Use a positive decimal string in token units. SOL accepts up to nine decimal places and USDC accepts six. The other token is the output. The preview uses **50 basis points (0.50%) of slippage** for both directions.

For example, the synthetic reverse-pair fixture in [the tests](tests/test_quote.py) produces these amounts.

| Field | Example | Meaning |
| --- | --- | --- |
| `input` | 10.000000 USDC | Exact amount requested |
| `estimated_output` | 0.200000001 SOL | Output estimate from the provider |
| `minimum_output` | 0.199000001 SOL | Minimum for this quote |
| `quoted_fee` | 0.040000 USDC | 40 bps, estimated on the input side |

The tool preserves exact decimal and base-unit strings. The fee can be provider-reported or estimated. Its `side`, `source` and `collection_ready` fields describe the quote. Display the fee separately without subtracting it again. A preview collects no fee. Bitpont can earn a [fee](https://www.bitpont.com/fees/) if you later complete a swap.

The plugin checks the 40 bps rate, amount, fee token and treasury recipient. When a collection account is supplied, it must match the treasury’s associated token account for the fee mint (wrapped SOL or USDC). If `collection_ready` is false, treat the amount as a preview only. The plugin rejects stale or expired responses and applies a 20-second review window to the API's `servedAt` time when supplied.

**The link only selects the pair.** Re-enter the amount on Bitpont. Check a fresh quote, slippage, minimum, fees and network costs before any wallet approval. The page can show different terms. `received_at_utc` records when this plugin received the estimate on your device. It gives no expiry guarantee.

## Network and permissions

Bitpont maintains this plugin and operates the [quote API](https://www.bitpont.com/developers/api-reference/). Each valid invocation makes one HTTPS POST to `https://www.bitpont.com/api/v1/agent/swap/solana/quote`. It sends the two fixed token mints in the requested direction, input amount in base units and slippage setting. Bitpont also receives normal HTTPS metadata including the caller’s IP address. The quote request excludes chat history and session identifiers. No redirects or automatic retries occur. Request a quote only if you want Bitpont to see that trade size.

The plugin registers one tool. It never opens links, connects a wallet, prepares a transaction, signs or submits. It reads no credentials or user files, writes no files, runs no shell commands or background processes, and adds no telemetry or referral parameters.

Unavailable, malformed or mismatched quotes return an error without a review link. If the endpoint is rate limited, wait before requesting another estimate. See [public access limits](https://www.bitpont.com/developers/free-access/).

## Verify from a checkout

Run the offline tests from the `plugins/bitpont` directory with Python 3.11 or newer. The Hermes command checks the manifest, tool registration and plugin policy.

```sh
python -B -m unittest discover -s tests -v
hermes plugins validate . --install-deps
```

This plugin uses the [Bitpont public integration license](LICENSE). See [Bitpont terms](https://www.bitpont.com/terms/#developer-license) for service and integration conditions.
