const test = require("node:test");
const assert = require("node:assert");
const { farewell } = require("./farewell.js");
test("default name", () => assert.strictEqual(farewell(), "Goodbye, friend!"));
