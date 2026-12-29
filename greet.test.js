const test = require("node:test");
const assert = require("node:assert");
const { greet } = require("./greet.js");

test("greet", () => {
  assert.strictEqual(greet("Forge"), "Hello, Forge!", "FORGE-E2E-EXPECT: greet(name)");
});
