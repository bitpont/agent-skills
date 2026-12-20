function incomplete(item) {
  const unavailable = ["stale", "partial", "degraded", "unavailable", "pending", "error", "expired"];
  return item.error != null || item.available === false ||
    item.stale || item.partial || item.isPartial || item.degraded || item.expired ||
    unavailable.includes(item.state) || unavailable.includes(item.status) ||
    unavailable.includes(item.freshness);
}

// Compare in integer space. Returning decimal strings keeps the result JSON-safe.
export function summarize(snapshot) {
  const { resource, state, observedAt, data } = snapshot;
  if (resource !== "gmx.markets" || state !== "available" ||
      !Number.isSafeInteger(observedAt) || observedAt < 1 ||
      typeof data?.network !== "string" || !data.network ||
      !Array.isArray(data.markets) || incomplete(snapshot) || incomplete(data)) {
    throw new Error("Unusable GMX snapshot. Check availability, freshness and coverage.");
  }
  const markets = [];
  let unavailable = 0;
  for (const market of data.markets) {
    if (market?.available !== true) {
      unavailable++;
      continue;
    }
    if (incomplete(market)) throw new Error("Unusable GMX snapshot. Incomplete market data.");
    const { address, symbol, longInterest, shortInterest } = market;
    if (typeof address !== "string" || !/^0x[0-9a-f]{40}$/i.test(address) ||
        typeof symbol !== "string" || !symbol ||
        ![longInterest, shortInterest].every(v => typeof v === "string" && /^\d+$/.test(v))) {
      throw new Error("Invalid market identity or raw amount");
    }
    markets.push({
      address, symbol, longInterest, shortInterest,
      longMinusShort: String(BigInt(longInterest) - BigInt(shortInterest))
    });
  }
  return {
    network: data.network, observedUTC: new Date(observedAt).toISOString(),
    unavailable, markets
  };
}

export async function read(fetchImpl = fetch) {
  const response = await fetchImpl("https://www.bitpont.com/api/v1/read/gmx.markets", {
    signal: AbortSignal.timeout(15000), redirect: "error"
  });
  if (response.status === 429) {
    throw new Error("Rate limited. Retry-After: " + (response.headers.get("Retry-After") ?? "unspecified"));
  }
  if (response.status !== 200) throw new Error("HTTP " + response.status);
  return summarize(await response.json());
}

if (import.meta.main) {
  try {
    if (process.argv.length !== 3 || process.argv[2] !== "--live") {
      throw new Error("Usage: node read.mjs --live");
    }
    console.log(JSON.stringify(await read(), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
