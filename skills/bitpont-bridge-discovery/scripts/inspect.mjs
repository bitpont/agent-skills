// Minimal client for Bitpont's compact, JSON-response catalog.
const endpoint = "https://www.bitpont.com/api/v1/mcp?catalog=compact";
const target = "bitpont_bridgeQuote";
const version = "2025-11-25";

export async function inspect(fetchImpl = fetch) {
  const headers = { "Content-Type": "application/json", Accept: "application/json, text/event-stream" };
  let nextId = 1;
  async function send(method, params) {
    const id = method === "notifications/initialized" ? undefined : nextId++;
    const response = await fetchImpl(endpoint, {
      method: "POST", headers: { ...headers }, redirect: "error",
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({ jsonrpc: "2.0", id, method, params })
    });
    if (response.status === 429) {
      throw new Error("Rate limited. Retry-After: " + (response.headers.get("Retry-After") ?? "unspecified"));
    }
    if (id === undefined && [200, 202, 204].includes(response.status)) return;
    if (response.status !== 200) throw new Error("HTTP " + response.status);
    if (method === "initialize" && response.headers.has("Mcp-Session-Id")) {
      headers["Mcp-Session-Id"] = response.headers.get("Mcp-Session-Id");
    }
    if (!response.headers.get("Content-Type")?.includes("application/json")) {
      throw new Error("Expected a JSON response. Use an MCP client for event streams.");
    }
    const rpc = await response.json();
    if (rpc.jsonrpc !== "2.0" || rpc.id !== id || rpc.error || !rpc.result || rpc.result.isError) {
      throw new Error("Invalid or failed MCP response for " + method);
    }
    return rpc.result;
  }

  const init = await send("initialize", {
    protocolVersion: version, capabilities: {},
    clientInfo: { name: "bitpont-discovery", version: "0.1.0" }
  });
  if (init.protocolVersion !== version) throw new Error("Unsupported MCP protocol version");
  headers["MCP-Protocol-Version"] = version;
  await send("notifications/initialized");
  const list = await send("tools/list", {});
  if (!["bitpont_searchTools", "bitpont_getTool"].every(name =>
    Array.isArray(list.tools) && list.tools.some(t => t.name === name))) {
    throw new Error("Expected Bitpont's compact catalog");
  }
  const hits = await send("tools/call", {
    name: "bitpont_searchTools", arguments: { query: "bridgeQuote" }
  });
  if (!hits.structuredContent?.tools?.some(t => t.name === target)) {
    throw new Error("No exact bridge quote tool in the search results");
  }
  const result = await send("tools/call", {
    name: "bitpont_getTool", arguments: { name: target }
  });
  const tool = result.structuredContent;
  const required = tool?.inputSchema?.required;
  if (tool?.name !== target || typeof tool.publicAccess !== "boolean" ||
      typeof tool.scope !== "string" || !tool.scope || !Array.isArray(required) ||
      !required.every(key => typeof key === "string") ||
      !["sourceChain", "destinationChain"].every(key => required.includes(key))) {
    throw new Error("Missing or changed bridge quote metadata");
  }
  return {
    name: tool.name, scope: tool.scope, publicAccess: tool.publicAccess, required,
    conditionalVariants: tool.inputSchema.oneOf?.length ?? 0
  };
}

if (import.meta.main) {
  try {
    if (process.argv.length !== 3 || process.argv[2] !== "--live") {
      throw new Error("Usage: node inspect.mjs --live");
    }
    console.log(JSON.stringify(await inspect(), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
