---
name: bitpont-gmx-interest
description: Compare raw long and short open interest for GMX markets from Bitpont. Use for exact market snapshots, differences and data availability.
---

# Compare raw GMX open interest

For a current read, run `node scripts/read.mjs --live` from this skill directory with Node.js 24.2 or newer. The script makes one [public GET](https://www.bitpont.com/api/v1/read/gmx.markets). For a supplied JSON snapshot, work from that snapshot unless the user asks for an update.

- Check `resource` equals `gmx.markets`, the snapshot has `state` equal to `available` and each included row has `available` equal to true. Treat missing values as unavailable. If a stale or partial response arrives, report that state and withhold a current comparison.
- Use `observedAt` in epoch milliseconds to report the observation in UTC. If the user set a freshness limit, compare this observation with the current time. A cached response can be older than the request.
- Identify each market by network and market address. A symbol can occur more than once. Keep matching markets separate and report unavailable rows.
- Preserve both decimal strings. The script computes `longMinusShort` with integer arithmetic. A positive result means long interest is larger. Label the difference as raw units. Never infer USD, leverage or a trading signal from this difference.
- On HTTP 429 report `Retry-After` if present and stop. No credentials or wallet should be requested.

Example request — “Which GMX markets in Bitpont's current snapshot have more short interest? Include the exact raw difference and UTC time.”

[Public reads](https://www.bitpont.com/developers/free-access/) · [Response states](https://www.bitpont.com/developers/errors/)
