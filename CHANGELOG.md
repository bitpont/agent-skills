# Changelog

## 0.3.0 · 2026-12-18

Add a [SOL to USDC quote guide](https://github.com/bitpont/agent-skills/tree/v0.3.0/skills/bitpont-solana-quote) for checking a minimum output and fee before manual review. This standalone skill needs no installation, credentials or wallet. Existing skills and the Hermes plugin are unchanged. No migration is needed.

## 0.2.0 · 2026-12-18

Add a [Hermes Agent plugin](https://github.com/bitpont/agent-skills/tree/v0.2.0/plugins/bitpont) for read-only SOL and USDC swap estimates in either direction. Each quote shows the expected output, minimum, fee and a pair link for a separate wallet review. No wallet access or API key is required. The existing two skills are unchanged.

## 0.1.0 · 2026-12-18

Add two self-contained skills with Node.js helpers, synthetic fixtures and tests for exact tool selection and integer precision.
