import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

const root = new URL("../", import.meta.url);
const slug = "bitpont-networks";
const plugin = "plugins/" + slug + "/";
const skill = plugin + "skills/token-identity/";
const get = path => readFileSync(new URL(path, root), "utf8").replaceAll("\r\n", "\n");
const json = path => JSON.parse(get(path));
const quickstart = "https://www.bitpont.com/developers/quickstart/";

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

test("token discovery does not register a dispatcher in any supported client", () => {
  const files = readdirSync(new URL(plugin, root), { recursive: true });
  for (const file of files) {
    assert.doesNotMatch(file, /(^|[\\/])\.?mcp(_config)?\.json$/i);
    if (!file.endsWith(".json")) continue;
    const manifest = JSON.stringify(json(plugin + file));
    assert.doesNotMatch(manifest, /"mcpServers"|\/api\/v1\/mcp/i);
  }
  assert.equal(json(plugin + "plugin.json").extensions["com.openai"].interface.websiteURL, quickstart);
  assert.equal(json(plugin + ".claude-plugin/plugin.json").homepage, quickstart);
});

test("Antigravity preserves the token skill and its marketplace metadata", () => {
  const agy = json(plugin + ".antigravity-plugin/plugin.json");
  const portable = json(plugin + "plugin.json");
  assert.equal(agy.name, portable.name);
  assert.equal(agy.version, portable.version);
  assert.equal(agy.author.url, "https://www.bitpont.com/");
  assert.equal(agy.homepage, quickstart);
  assert.equal(agy.logo, "assets/icon.png");
  const logo = readFileSync(new URL(plugin + agy.logo, root));
  assert.equal(logo.readUInt32BE(16), logo.readUInt32BE(20));
  assert.ok(logo.readUInt32BE(16) >= 128);
  assert.ok(agy.suggestedPrompts.length > 0 && agy.suggestedPrompts.length <= 3);
  assert.match(get(skill + "SKILL.md"), /^---\r?\nname: token-identity\r?\n/);
});

test("standalone instructions use only public token and pair reads", () => {
  const text = get(skill + "SKILL.md");
  assert.doesNotMatch(text, /bitpont_callTool|bitpont_getTool|\/api\/v1\/mcp|\bPOST\b/);
  const links = [...text.matchAll(/\]\((https?:[^)]+)\)/g)].map(m => m[1]);
  assert.deepEqual(links, [
    "https://www.bitpont.com/api/v1/read/bridge.tokens?chainId=evm:5042&q=USDC",
    "https://www.bitpont.com/api/v1/agent/discovery/swap-pairs?network=eclipse",
    "https://www.bitpont.com/swap/eclipse/"
  ]);
  for (const field of ["chainId", "isNative", "data.isPartial", "data.nextPage", "agent.swapPairBrowser"]) {
    assert.ok(text.includes(field), field);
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
      assert.equal(api, "[Eclipse pairs](" + prefix + "/api/v1/agent/discovery/swap-pairs?network=eclipse)");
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
