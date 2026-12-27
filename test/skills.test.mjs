import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { summarize, read } from "../skills/bitpont-gmx-interest/scripts/read.mjs";
import { inspect } from "../skills/bitpont-bridge-discovery/scripts/inspect.mjs";

const skills = new URL("../skills/", import.meta.url);
for (const name of readdirSync(skills)) {
  test(name + " can be located and run without triggering a default request", () => {
    const dir = new URL(name + "/", skills);
    const markdown = readFileSync(new URL("SKILL.md", dir), "utf8").replaceAll("\r\n", "\n");
    const header = markdown.split("---\n")[1];
    assert.ok(header.includes("name: " + name + "\n"));
    assert.match(header, /description: .+/);
    if (name === "bitpont-swap-direction") {
      assert.deepEqual(readdirSync(dir), ["SKILL.md"]);
      assert.ok(markdown.includes("https://www.bitpont.com/api/v1/agent/discovery/swap-pairs?network=aptos"));
      for (const term of ["direction=from", "direction=to", "from.address", "to.address",
                          "three pages per direction", "data.nextPage", "agent.swapPairBrowser",
                          "Do not call `bitpont_callTool`", "Stop before quotes"]) {
        assert.ok(markdown.includes(term), term);
      }
      assert.doesNotMatch(markdown, /^```|^curl |^node /m);
      return;
    }
    if (name === "bitpont-solana-quote") {
      assert.deepEqual(readdirSync(dir), ["SKILL.md"]);
      const commands = markdown.split("\n").filter(line => line.startsWith("curl "));
      assert.equal(commands.length, 1);
      const [command] = commands;
      const payload = {
        inputMint: "So11111111111111111111111111111111111111112",
        outputMint: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v",
        amount: "1000000000",
        slippageBps: 50
      };
      assert.equal(command,
        `curl -fsS --max-time 25 -w '%{stderr}HTTP %{http_code}\\n' -H 'Content-Type: application/json' --data '${JSON.stringify(payload)}' 'https://www.bitpont.com/api/v1/agent/swap/solana/quote'`);
      assert.match(markdown, /require `HTTP 200`/i);
      assert.equal(markdown.match(/^```sh$/gm)?.length, 1);
      assert.ok(markdown.includes("(https://www.bitpont.com/swap/sol/usdc/)"));
      const [, out, min] = markdown.match(/outAmount=(\d+)`, `minOut=(\d+)/) ?? [];
      assert.ok(BigInt(min) <= BigInt(out));
      assert.ok(BigInt(min) >= BigInt(out) * 9950n / 10000n);
      const shortfall = 57000000n - BigInt(min);
      assert.ok(markdown.includes(`0.${String(shortfall).padStart(6, "0")} USDC`));
      return;
    }
    const helper = markdown.match(/node (scripts\/[a-z]+\.mjs) --live/)[1];
    const cli = spawnSync(process.execPath, [fileURLToPath(new URL(helper, dir))], { encoding: "utf8" });
    assert.equal(cli.status, 1);
    assert.match(cli.stderr, /Usage:/);
    assert.equal(cli.stdout, "");
  });
}

test("single-file installs carry the full license and a path without helper scripts", () => {
  const notice = readFileSync(new URL("../LICENSE", import.meta.url), "utf8").replaceAll("\r\n", "\n");
  for (const name of readdirSync(skills)) {
    const text = readFileSync(new URL(name + "/SKILL.md", skills), "utf8").replaceAll("\r\n", "\n");
    assert.match(text.split("---\n")[1], /^license: Bitpont public integration materials license$/m);
    assert.ok(text.endsWith(notice));
    if (name === "bitpont-bridge-discovery") {
      assert.match(text, /existing MCP client/);
      assert.ok(text.includes("https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/"));
      assert.ok(text.includes("Streamable HTTP"));
      assert.ok(text.includes("`https://www.bitpont.com/api/v1/mcp?catalog=compact`"));
      assert.match(text, /Keep tool approvals enabled/);
      assert.match(text, /Never invoke the quote tool or `bitpont_callTool`/);
    } else if (name === "bitpont-jupiter-vault") {
      assert.ok(text.includes("https://www.bitpont.com/api/v1/mcp?catalog=compact"));
      assert.ok(text.includes("outputSchema.properties.resource.const"));
      assert.ok(text.includes('{"name":"bitpont_read_jupiter_lending_vaults","arguments":{}}'));
    } else if (name === "bitpont-gmx-interest") {
      assert.ok(text.includes("https://www.bitpont.com/api/v1/read/gmx.markets"));
      assert.ok(text.includes("BigInt(longInterest) - BigInt(shortInterest)"));
    }
  }
});

function marketSnapshot() {
  const market = {
    address: "0x" + "1".repeat(40), symbol: "ETH/USD", available: true,
    longInterest: "1000000000000000000000000000000000001",
    shortInterest: "1000000000000000000000000000000000000"
  };
  return {
    resource: "gmx.markets", state: "available", observedAt: 1735689600000,
    data: { network: "arbitrum", markets: [
      market, { ...market, address: "0x" + "2".repeat(40), longInterest: "0" },
      { available: false }
    ] }
  };
}

test("reject contradictory availability signals before comparing GMX rows", () => {
  for (const patch of [
    { freshness: "stale" }, { status: "degraded" }, { available: false }, { error: {} },
    { partial: true }, { isPartial: true }, { stale: true }, { expired: true }, { state: "partial" }
  ]) {
    const input = marketSnapshot();
    assert.throws(() => summarize({ ...input, ...patch }), /Unusable GMX/);
    assert.throws(() => summarize({ ...input, data: { ...input.data, ...patch } }), /Unusable GMX/);
    if (patch.available !== false) {
      Object.assign(input.data.markets[0], patch);
      assert.throws(() => summarize(input), /Unusable GMX/);
    }
  }
  const input = { ...marketSnapshot(), freshness: "observed", error: null };
  assert.equal(summarize(input).markets[0].longMinusShort, "1");
});

test("general setup uses the full hosted catalog and inspects a listed schema", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8").replaceAll("\r\n", "\n");
  const intro = readme.split("\n## ")[0];
  const full = "https://www.bitpont.com/api/v1/mcp?catalog=full";
  assert.ok(intro.includes(full));
  assert.deepEqual(readme.match(/^opencode mcp add .*$/gm), ["opencode mcp add bitpont --url '" + full + "'"]);
  for (const term of ["tools/list", "nextCursor", "bitpont_bridgeQuote", "inputSchema.required"]) {
    assert.ok(intro.includes(term), term);
  }
  assert.doesNotMatch(intro, /bitpont_(searchTools|getTool|callTool)/);
});

test("hosted finance prompt example uses an exact name and no private arguments", () => {
  const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8").replaceAll("\r\n", "\n");
  const section = readme.split("## Get finance guidance from hosted MCP\n")[1].split("\n## ")[0];
  const example = JSON.parse(section.split("```json\n")[1].split("\n```")[0]);
  assert.deepEqual(example, {
    method: "prompts/get", params: { name: "bitpont_check_funding", arguments: {} }
  });
  assert.ok(section.includes("https://www.bitpont.com/api/v1/mcp?catalog=full"));
  assert.match(section, /prompts\/list/);
  for (const name of ["check_funding", "payment_readiness", "compare_costs", "transaction_recovery"]) {
    assert.ok(section.includes("| `bitpont_" + name + "` |"));
  }
});

test("reject HTTP 206 even with a valid GMX snapshot", async () => {
  await assert.rejects(read(async () => Response.json(marketSnapshot(), { status: 206 })), /HTTP 206/);
});

test("keyless GMX read keeps markets with the same symbol separate and subtracts exactly", async () => {
  const result = await read(async (url, opts) => {
    assert.equal(url, "https://www.bitpont.com/api/v1/read/gmx.markets");
    assert.equal(opts.headers, undefined);
    assert.equal(opts.method ?? "GET", "GET");
    assert.equal(opts.redirect, "error");
    return Response.json(marketSnapshot());
  });
  assert.equal(result.observedUTC, "2025-01-01T00:00:00.000Z");
  assert.equal(result.network, "arbitrum");
  assert.equal(result.unavailable, 1);
  assert.equal(result.markets.length, 2);
  assert.notEqual(result.markets[0].address, result.markets[1].address);
  assert.equal(result.markets[0].longMinusShort, "1");
  assert.equal(result.markets[1].longMinusShort, "-1000000000000000000000000000000000000");
});

for (const state of ["partial", "stale", "unavailable"]) {
  test("withhold " + state + " market comparisons", () => {
    assert.throws(() => summarize({ ...marketSnapshot(), state }), /Unusable GMX/);
  });
}

test("refuse missing amounts, floats, negative raw values and malformed market identity", () => {
  for (const change of [{ longInterest: null }, { shortInterest: 12.5 }, { longInterest: "-1" }, { address: "ETH" }]) {
    const input = marketSnapshot();
    Object.assign(input.data.markets[0], change);
    assert.throws(() => summarize(input), /Invalid market/);
  }
});

for (const run of [inspect, read]) {
  test(run.name + " propagates Retry-After without retrying", async () => {
    let calls = 0;
    await assert.rejects(run(async () => {
      calls++;
      return new Response(null, { status: 429, headers: { "Retry-After": "42" } });
    }), /Retry-After: 42/);
    assert.equal(calls, 1);
  });
}

const exact = "bitpont_bridgeQuote";
const required = ["sourceChain", "from", "destinationChain", "to", "amount", "slippageBps"];

function catalog({
  names = ["bitpont_bridgeQuoteStatus", exact], patch = {}, wrongId = false,
  listed = ["bitpont_searchTools", "bitpont_getTool", "bitpont_callTool"]
} = {}) {
  const messages = [];
  const fetchImpl = async (url, opts) => {
    assert.equal(url, "https://www.bitpont.com/api/v1/mcp?catalog=compact");
    assert.equal(opts.method, "POST");
    assert.equal(opts.redirect, "error");
    const message = JSON.parse(opts.body);
    const { id, method, params } = message;
    messages.push(message);
    const response = (result, headers) => Response.json({ jsonrpc: "2.0", id, result }, { headers });
    if (method === "initialize") {
      return response({ protocolVersion: params.protocolVersion }, { "Mcp-Session-Id": "test-session" });
    }
    assert.equal(opts.headers["Mcp-Session-Id"], "test-session");
    assert.equal(opts.headers["MCP-Protocol-Version"], "2025-11-25");
    if (method === "notifications/initialized") {
      assert.equal(id, undefined);
      return new Response(null, { status: 202 });
    }
    if (method === "tools/list") {
      return response({ tools: listed.map(name => ({ name })) });
    }
    assert.equal(method, "tools/call");
    if (params.name === "bitpont_searchTools") {
      assert.deepEqual(params.arguments, { query: "bridgeQuote" });
      return response({ structuredContent: { tools: names.map(name => ({ name })) } });
    }
    assert.deepEqual(params, { name: "bitpont_getTool", arguments: { name: exact } });
    if (wrongId) return Response.json({ jsonrpc: "2.0", id: 99, result: {} });
    return response({ structuredContent: {
      name: exact, publicAccess: true, scope: "quotes:read",
      inputSchema: { required, oneOf: [{}, {}] }, ...patch
    } });
  };
  return { messages, fetchImpl };
}

test("inspect the exact match, expose all fields and stop before a quote", async () => {
  const { fetchImpl, messages } = catalog();
  assert.deepEqual(await inspect(fetchImpl), {
    name: exact, publicAccess: true, scope: "quotes:read", required, conditionalVariants: 2
  });
  assert.deepEqual(messages.map(m => m.method), [
    "initialize", "notifications/initialized", "tools/list", "tools/call", "tools/call"
  ]);
  assert.deepEqual(messages.slice(-2).map(m => m.params.name), ["bitpont_searchTools", "bitpont_getTool"]);
});

test("a direct catalog without helpers stops inspection before any tool call", async () => {
  const { fetchImpl, messages } = catalog({ listed: [exact, "bitpont_swapNetworkQuote"] });
  await assert.rejects(inspect(fetchImpl), /compact catalog/);
  assert.deepEqual(messages.map(m => m.method), ["initialize", "notifications/initialized", "tools/list"]);
});

test("stop discovery on a partial catalog even when the expected tools are present", async () => {
  const { fetchImpl, messages } = catalog();
  await assert.rejects(inspect(async (url, opts) => {
    const response = await fetchImpl(url, opts);
    if (messages.at(-1).method !== "tools/list") return response;
    return Response.json(await response.json(), { status: 206 });
  }), /HTTP 206/);
  assert.equal(messages.length, 3);
});

test("a near-match cannot trigger a second tool call", async () => {
  const { fetchImpl, messages } = catalog({ names: ["bitpont_bridgeQuoteStatus"] });
  await assert.rejects(inspect(fetchImpl), /No exact/);
  assert.equal(messages.length, 4);
});

test("report access changes without inferring the old permissions", async () => {
  const { fetchImpl } = catalog({ patch: { publicAccess: false, scope: "different" } });
  const result = await inspect(fetchImpl);
  assert.equal(result.publicAccess, false);
  assert.equal(result.scope, "different");
});

test("refuse mismatched response IDs, incomplete input contracts and missing permissions", async () => {
  await assert.rejects(inspect(catalog({ wrongId: true }).fetchImpl), /Invalid or failed/);
  for (const patch of [{ name: "other" }, { publicAccess: undefined }, { inputSchema: { required: ["from"] } }]) {
    await assert.rejects(inspect(catalog({ patch }).fetchImpl), /Missing or changed/);
  }
});
