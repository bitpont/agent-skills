---
name: bitpont-gmx-interest
description: Compare raw long and short open interest for GMX markets from Bitpont. Use for exact market snapshots, differences and data availability.
license: Bitpont public integration materials license
---

# Compare raw GMX open interest

Use Bitpont’s hosted GMX endpoint for current data. Analyze a supplied snapshot only for a historical review and label it with its observation time. For a live read, choose one method.

- If `scripts/read.mjs` is present and Node.js 24.2 or newer is available, run `node scripts/read.mjs --live` from this skill directory.
- If the helper or runtime is missing, use an existing HTTP client for one [public GET](https://www.bitpont.com/api/v1/read/gmx.markets). Send no credentials, refuse redirects and stop after 15 seconds. Require HTTP 200 and valid JSON. Stop on timeout or any other status, including 206 Partial Content. If no client is available, report that a current comparison is unavailable. Never download a replacement script.

For the direct response or saved snapshot, apply these checks.

- Check `resource` equals `gmx.markets`, the snapshot has `state` equal to `available` and each included row has `available` equal to true. Treat missing values as unavailable. Check the response, `data` and each included row for errors or stale, partial, degraded or expired data. Withhold the comparison if any check fails.
- Require `observedAt` to be a positive, safe integer in epoch milliseconds that converts to a valid UTC time. Report that time. If the user set a freshness limit, compare this observation with the current time. A cached response can be older than the request.
- Require a nonempty `data.network` and an array of `data.markets`. Count rows without `available: true` as unavailable. For each remaining row, require a nonempty symbol and an address of `0x` followed by 40 hexadecimal digits. Keep markets with the same symbol separate by network and address.
- Require `longInterest` and `shortInterest` to be strings of decimal digits only. Preserve both strings. Compute `longMinusShort` as `BigInt(longInterest) - BigInt(shortInterest)` or the equivalent exact integer subtraction. Return the signed result as a decimal string. If validation or exact arithmetic is unavailable, withhold the comparison. A positive result means long interest is larger. Label the difference as raw units. Never infer USD, leverage or a trading signal from this difference.
- On HTTP 429 report `Retry-After` if present and stop. No credentials or wallet should be requested.

Example request — “Which GMX markets in Bitpont's current snapshot have more short interest? Include the exact raw difference and UTC time.”

[Public reads](https://www.bitpont.com/developers/free-access/) · [Response states](https://www.bitpont.com/developers/errors/)

## License

Bitpont publishes the first-party code, examples and documentation in this
repository as public integration materials under the terms below.
Source: https://www.bitpont.com/terms/#developer-license

Public integration materials license

Copyright © 2026 Bitpont. These permissions apply only to the first-party SDK, declarations, examples and API documentation expressly published through Bitpont’s public downloads.

You may use, copy, modify and distribute those integration materials as needed to develop, operate and distribute integrations with the Bitpont API, including commercial applications, without an additional copyright-license fee. Retain this notice with substantial copies and identify material modifications. API access, usage limits and separately agreed commercial charges still apply; this is not a promise of free or uninterrupted API service.

You retain rights in your independently created code. This license does not require you to publish it or transfer it to LIMIT SRL. It grants no rights to Bitpont’s proprietary backend, a white-label copy of the application, or its branding as your own. Third-party licenses and mandatory rights remain unaffected.

To the extent permitted by law, these integration materials are supplied as-is, without a warranty of fitness or continuous availability. Nothing excludes liability or remedies that cannot lawfully be excluded.
