import test from "node:test";
import assert from "node:assert/strict";
import { read, verify } from "../skills/bitpont-jupiter-vault/scripts/check.mjs";

function snapshot() {
  const vault = {
    id: 1, type: 1, registeredMarket: true, identityResolved: true,
    smartCol: false, smartDebt: false, collateral: "SOL", debt: "USDC",
    vaultAddress: "nMzVs8GiXMVUENEwkev7JZfDcCENmz18ScheeVRdnb1",
    collateralAssets: [{ symbol: "SOL", mint: "So11111111111111111111111111111111111111112",
      decimals: 9, identityResolved: true }],
    debtAssets: [{ symbol: "USDC", mint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
      decimals: 6, identityResolved: true }]
  };
  return {
    resource: "jupiter-lending.vaults", state: "available", freshness: "observed",
    observedAt: 1704067200000, pagination: null,
    data: { network: "mainnet-beta", provider: "jupiter-lend", vaults: [vault] }
  };
}

test("links to the correct market and keeps the two roles distinct", () => {
  const result = verify(snapshot());
  assert.equal(result.observedUTC, "2024-01-01T00:00:00.000Z");
  assert.equal(result.collateral.symbol, "SOL");
  assert.equal(result.debt.symbol, "USDC");
  assert.equal(result.collateral.decimals, 9);
  assert.equal(result.debt.decimals, 6);
  assert.equal(result.market, "https://www.bitpont.com/earn/solana/borrow/jupiter/1/");
});

test("rejects incomplete data and ambiguous, reversed or changed identities", () => {
  for (const change of [
    s => { s.state = "partial"; },
    s => { s.freshness = "stale"; },
    s => { s.error = {}; },
    s => { s.status = "degraded"; },
    s => { s.isPartial = true; },
    s => { s.data.stale = true; },
    s => { s.data.state = "partial"; },
    s => { s.data.freshness = "expired"; },
    s => { s.data.available = false; },
    (s, v) => { v.status = "stale"; },
    (s, v) => { v.degraded = true; },
    (s, v) => { v.collateralAssets[0].partial = true; },
    (s, v) => { v.debtAssets[0].expired = true; },
    s => { s.data.network = "devnet"; },
    s => { s.observedAt = null; },
    s => { s.pagination = { next: "2" }; },
    s => { s.data.vaults = []; },
    (s, v) => { s.data.vaults.push({ ...v, id: 42 }); },
    (s, v) => { s.data.vaults.push({ ...v, vaultAddress: "another" }); },
    (s, v) => { v.registeredMarket = false; },
    (s, v) => { v.smartDebt = true; },
    (s, v) => { v.debtAssets[0].identityResolved = false; },
    (s, v) => { v.debtAssets[0].mint = "other"; },
    (s, v) => { v.collateralAssets[0].decimals = 6; },
    (s, v) => { v.collateralAssets.push(v.debtAssets[0]); },
    (s, v) => { [v.collateralAssets, v.debtAssets] = [v.debtAssets, v.collateralAssets]; }
  ]) {
    const s = snapshot();
    change(s, s.data.vaults[0]);
    assert.throws(() => verify(s));
  }
});

test("withhold the market link on HTTP 206 even with a valid catalog", async () => {
  await assert.rejects(read(async () => Response.json(snapshot(), { status: 206 })), /HTTP 206/);
});

test("sends one fixed request without credentials and stops on rate limiting", async () => {
  let calls = 0;
  await assert.rejects(read(async (url, opts) => {
    calls++;
    assert.equal(url, "https://www.bitpont.com/api/v1/read/jupiter-lending.vaults");
    assert.equal(opts.redirect, "error");
    assert.deepEqual(opts.headers, { Accept: "application/json" });
    return new Response(null, { status: 429, headers: { "Retry-After": "9" } });
  }), /Retry-After: 9/);
  assert.equal(calls, 1);
});
