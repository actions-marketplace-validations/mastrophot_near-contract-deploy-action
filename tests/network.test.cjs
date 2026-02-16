const test = require("node:test");
const assert = require("node:assert/strict");
const { buildExplorerUrl, normalizeExplorerBaseUrl, getNetworkPreset } = require("../build/network.js");

test("returns default network presets", () => {
  assert.equal(getNetworkPreset("mainnet").rpcUrl, "https://rpc.mainnet.near.org");
  assert.equal(getNetworkPreset("testnet").rpcUrl, "https://rpc.testnet.near.org");
  assert.equal(getNetworkPreset("custom"), null);
});

test("normalizes explorer base URL", () => {
  assert.equal(normalizeExplorerBaseUrl("https://nearblocks.io/txns"), "https://nearblocks.io/txns/");
  assert.equal(normalizeExplorerBaseUrl(""), "");
});

test("builds explorer URL", () => {
  assert.equal(
    buildExplorerUrl("https://nearblocks.io/txns/", "abc123"),
    "https://nearblocks.io/txns/abc123"
  );
  assert.equal(buildExplorerUrl("", "abc123"), "");
});
