const test = require("node:test");
const assert = require("node:assert");
const { farewell } = require("./farewell.js");
test("farewell", () => assert.strictEqual(farewell("Forge"), "Goodbye, Forge!"));
