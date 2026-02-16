const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { resolveConfig, isValidAccountId } = require("../build/config.js");

function createTempWasm() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "near-action-"));
  const file = path.join(dir, "contract.wasm");
  fs.writeFileSync(file, Buffer.from([0, 97, 115, 109]));
  return file;
}

test("validates account id helper", () => {
  assert.equal(isValidAccountId("alice.near"), true);
  assert.equal(
    isValidAccountId("0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef"),
    true
  );
  assert.equal(isValidAccountId("BAD.ID"), false);
});

test("resolves config for testnet with defaults", () => {
  const contractPath = createTempWasm();
  const config = resolveConfig({
    network: "testnet",
    accountId: "alice.testnet",
    privateKey: "ed25519:8m7N5fA9fY75JKt3jz2SKvQx8CB8QJ2YSp6oe3zRFnYh",
    contractPath,
    rpcUrl: "",
    explorerBaseUrl: "",
    maxRetries: "2",
    retryDelayMs: "1000"
  });

  assert.equal(config.networkId, "testnet");
  assert.equal(config.rpcUrl, "https://rpc.testnet.near.org");
  assert.equal(config.explorerBaseUrl, "https://testnet.nearblocks.io/txns/");
  assert.equal(config.maxRetries, 2);
});

test("requires rpc url for custom network", () => {
  const contractPath = createTempWasm();
  assert.throws(
    () =>
      resolveConfig({
        network: "localnet",
        accountId: "alice.testnet",
        privateKey: "ed25519:8m7N5fA9fY75JKt3jz2SKvQx8CB8QJ2YSp6oe3zRFnYh",
        contractPath,
        rpcUrl: "",
        explorerBaseUrl: "",
        maxRetries: "2",
        retryDelayMs: "1000"
      }),
    /rpc-url is required/
  );
});
