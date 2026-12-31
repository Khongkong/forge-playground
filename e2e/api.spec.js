/** The HTTP API. Needs `npm ci`; `npm test` leaves it out, `npm run test:api` runs it. */

import assert from "node:assert/strict";
import { after, before, test } from "node:test";

import { createApp } from "../server/app.js";
import { createStore } from "../server/store.js";

let server;
let base;

before(async () => {
  server = createApp(await createStore()).listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://127.0.0.1:${server.address().port}/api/todos`;
});
after(() => server.close());

const send = (method, path = "", body) =>
  fetch(base + path, {
    method,
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

test("a todo can be added, completed, listed and removed", async () => {
  const created = await send("POST", "", { title: "Buy milk", priority: "high" });
  assert.equal(created.status, 201);
  const { id } = await created.json();
  assert.equal((await (await send("PATCH", `/${id}`, { done: true })).json()).done, true);
  assert.deepEqual(
    (await (await send("GET")).json()).map((todo) => todo.id),
    [id],
  );
  assert.equal((await send("DELETE", `/${id}`)).status, 204);
  assert.equal((await send("DELETE", `/${id}`)).status, 404);
});

test("completed todos are cleared together", async () => {
  await send("POST", "", { title: "open" });
  const { id } = await (await send("POST", "", { title: "done" })).json();
  await send("PATCH", `/${id}`, { done: true });
  assert.deepEqual(await (await send("DELETE", "/completed")).json(), { removed: 1 });
});

test("bad requests are explained", async () => {
  const empty = await send("POST", "", { title: " " });
  assert.equal(empty.status, 400);
  assert.deepEqual(await empty.json(), { error: "Title is required", field: "title" });
  const broken = await fetch(base, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{",
  });
  assert.equal(broken.status, 400);
  assert.equal((await send("PATCH", "/nope", { done: true })).status, 404);
  assert.equal((await fetch(base.replace("todos", "other"))).status, 404);
});
