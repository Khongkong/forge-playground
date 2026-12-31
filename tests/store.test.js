import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { createStore } from "../server/store.js";

async function temporaryFile(t) {
  const dir = await mkdtemp(join(tmpdir(), "todos-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return join(dir, "nested", "todos.json");
}

test("adds, updates and removes", async () => {
  const store = await createStore();
  const { id } = await store.add({ title: "a" });
  assert.equal((await store.update(id, { done: true })).done, true);
  assert.equal(await store.update("nope", { done: true }), null);
  assert.equal(await store.remove("nope"), false);
  assert.equal(await store.remove(id), true);
  assert.deepEqual(store.list(), []);
});

test("clears only what is completed", async () => {
  const store = await createStore();
  await store.add({ title: "open" });
  const { id } = await store.add({ title: "done" });
  await store.update(id, { done: true });
  assert.equal(await store.clearCompleted(), 1);
  assert.deepEqual(
    store.list().map((todo) => todo.title),
    ["open"],
  );
});

test("todos are there after a restart", async (t) => {
  const file = await temporaryFile(t);
  const store = await createStore({ file });
  await Promise.all(["a", "b", "c"].map((title) => store.add({ title })));
  assert.deepEqual((await createStore({ file })).list(), store.list());
  assert.equal(JSON.parse(await readFile(file, "utf8")).length, 3);
});

test("a refused change does not block the next one", async () => {
  const store = await createStore();
  await assert.rejects(store.add({ title: "" }), { name: "ValidationError" });
  await store.add({ title: "a" });
  assert.equal(store.list().length, 1);
});

test("a damaged file is reported, not replaced", async (t) => {
  const file = await temporaryFile(t);
  await (await createStore({ file })).add({ title: "a" });
  await writeFile(file, "{oops");
  await assert.rejects(createStore({ file }), /Cannot read the todos/);
  assert.equal(await readFile(file, "utf8"), "{oops");
});
