const test = require("node:test");
const assert = require("node:assert/strict");
const { toErrorMessage } = require("../build/deploy.js");

test("formats known error message", () => {
  assert.equal(toErrorMessage(new Error("boom")), "boom");
  assert.equal(toErrorMessage("boom"), "boom");
  assert.equal(toErrorMessage({ foo: "bar" }), "Unknown error");
});
