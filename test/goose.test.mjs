import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const recipe = JSON.parse(readFileSync(new URL("../recipes/quote-units.json", import.meta.url)));

test("goose recipe exposes one Bitpont metadata lookup with no credentials or local commands", () => {
  assert.deepEqual(Object.keys(recipe).sort(), ["description", "extensions", "instructions", "prompt", "title", "version"]);
  assert.deepEqual(recipe.extensions, [{
    type: "streamable_http",
    name: "bitpont",
    uri: "https://www.bitpont.com/api/v1/mcp?catalog=compact",
    timeout: 30,
    available_tools: ["bitpont_getTool"]
  }]);
});

test("goose compares both quote schemas and asks for a six-decimal example", () => {
  const targets = recipe.instructions.match(/bitpont_\w+/g);
  assert.deepEqual(targets?.sort(), ["bitpont_bridgeQuote", "bitpont_getTool", "bitpont_swapNetworkQuote"]);
  assert.ok(recipe.instructions.includes("inputSchema.properties.amount.description"));
  assert.ok(recipe.prompt.includes("1.25 tokens with six decimals"));
  assert.ok(recipe.prompt.includes("https://www.bitpont.com/developers/swap-networks/"));
});
