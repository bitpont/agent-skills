import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

const root = new URL("../", import.meta.url);
const slug = "bitpont-networks";
const plugin = "plugins/" + slug + "/";
const skill = plugin + "skills/token-identity/";
const get = path => readFileSync(new URL(path, root), "utf8").replaceAll("\r\n", "\n");
const json = path => JSON.parse(get(path));
const endpoint = "https://www.bitpont.com/api/v1/mcp";

test("both marketplace formats resolve the same network plugin once", () => {
  const sources = [json(".claude-plugin/marketplace.json"), json(".agents/plugins/marketplace.json")];
  for (const catalog of sources) {
    assert.equal(catalog.name, "bitpont");
    const items = catalog.plugins.filter(p => p.name === slug);
    assert.equal(items.length, 1);
    const src = items[0].source;
    assert.equal(typeof src === "string" ? src : src.path, "./plugins/" + slug);
  }
  const portable = json(plugin + "plugin.json");
  const claude = json(plugin + ".claude-plugin/plugin.json");
  for (const field of ["name", "version", "description"]) assert.equal(portable[field], claude[field]);
  assert.equal(portable.name, slug);
  assert.equal(get(plugin + "LICENSE"), get("LICENSE"));
  assert.deepEqual(readdirSync(new URL(plugin + "skills/", root)), ["token-identity"]);
});

test("only the hosted server is configured, without headers, commands or skipped approvals", () => {
  const portable = json(plugin + "mcp.json");
  const claude = json(plugin + ".claude-plugin/plugin.json");
  assert.deepEqual(portable.mcpServers, { bitpont: { type: "streamable-http", url: endpoint } });
  assert.deepEqual(claude.mcpServers, { bitpont: { type: "http", url: endpoint } });
  assert.ok(get(skill + "SKILL.md").includes(endpoint));
});

test("Antigravity installs one hosted server alongside the token skill", () => {
  const agy = json(plugin + ".antigravity-plugin/plugin.json");
  const portable = json(plugin + "plugin.json");
  assert.equal(agy.name, portable.name);
  assert.equal(agy.version, portable.version);
  assert.equal(agy.author.url, "https://www.bitpont.com/");
  assert.equal(agy.homepage, "https://www.bitpont.com/help/ai-agents/connect-bitpont-mcp/");
  assert.equal(agy.logo, "assets/icon.png");
  const logo = readFileSync(new URL(plugin + agy.logo, root));
  assert.equal(logo.readUInt32BE(16), logo.readUInt32BE(20));
  assert.ok(logo.readUInt32BE(16) >= 128);
  assert.ok(agy.suggestedPrompts.length > 0 && agy.suggestedPrompts.length <= 3);
  assert.deepEqual(json(plugin + "mcp_config.json"), {
    mcpServers: { bitpont: { serverUrl: endpoint } }
  });
  assert.match(get(skill + "SKILL.md"), /^---\r?\nname: token-identity\r?\n/);
});

test("dispatcher examples request only the two discovery tools", () => {
  const text = get(skill + "SKILL.md");
  assert.equal(text.split("---\n")[1].split("\n")[0], "name: token-identity");
  const calls = [...text.matchAll(/```json\n(.*?)\n```/gs)].map(m => JSON.parse(m[1]));
  assert.deepEqual(calls, [
    { name: "bitpont_read_bridge_tokens", arguments: { chainId: "evm:5042", q: "USDC" } },
    { name: "bitpont_spotPairSearch", arguments: { network: "eclipse", from: "ETH", to: "HypUSDC", limit: 3 } }
  ]);
  for (const check of ["bitpont_getTool", "publicAccess: true", "scope: discovery:read", "readOnlyHint: true", "destructiveHint: false"]) {
    assert.ok(text.includes(check));
  }
});

test("each network links to one public API read and its matching Bitpont page", () => {
  const rows = get(skill + "networks.md").split("\n").filter(line => line.startsWith("| ")).slice(2);
  assert.equal(rows.length, 20);
  const seen = new Set();
  for (const row of rows) {
    const [, name, key, api, site] = row.split("|").map(x => x.trim());
    const chain = key.slice(1, -1);
    assert.ok(!seen.has(chain) && !["evm:2741", "evm:48900"].includes(chain));
    seen.add(chain);
    const symbol = api.match(/^\[(.+?)\]/)[1];
    const prefix = "https://www.bitpont.com";
    if (name === "Eclipse") {
      assert.equal(chain, "solana:EAQLJCV2mh23BsK2P9oYpV5CHVLDNHTx");
      assert.equal(api, "[ETH to HypUSDC](" + prefix + "/api/v1/agent/discovery/swap-integration?network=eclipse)");
      assert.equal(site, "[Swap pair](" + prefix + "/swap/eclipse/eth/usdc/)");
    } else {
      assert.match(chain, /^evm:[1-9]\d*$/);
      assert.match(symbol, /^[A-Za-z0-9.]+$/);
      assert.equal(api, "[" + symbol + "](" + prefix + "/api/v1/read/bridge.tokens?chainId=" + chain + "&q=" + symbol + ")");
      const network = chain === "evm:42161" ? "arbitrum" : chain.replace(":", "-");
      assert.equal(site, "[Bridge tokens](" + prefix + "/bridge/networks/" + network + "/)");
    }
  }
});
