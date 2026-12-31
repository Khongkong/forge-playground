import assert from "node:assert/strict";
import { test } from "node:test";

import { createTodo, MAX_TITLE_LENGTH, updateTodo } from "../shared/todo.js";

const now = new Date("2026-01-02T03:04:05Z");
const make = (input) => createTodo(input, { id: "1", now });

test("a new todo has a trimmed title and defaults", () => {
  assert.deepEqual(make({ title: "  Buy milk " }), {
    id: "1",
    title: "Buy milk",
    done: false,
    priority: "normal",
    dueDate: null,
    createdAt: "2026-01-02T03:04:05.000Z",
    completedAt: null,
  });
});

test("a title is required and has a limit", () => {
  for (const title of [undefined, "", "   ", 7]) {
    assert.throws(() => make({ title }), { name: "ValidationError", field: "title" });
  }
  assert.equal(make({ title: "x".repeat(MAX_TITLE_LENGTH) }).title.length, MAX_TITLE_LENGTH);
  assert.throws(() => make({ title: "x".repeat(MAX_TITLE_LENGTH + 1) }), { field: "title" });
});

test("priority and due date must be valid", () => {
  assert.throws(() => make({ title: "a", priority: "urgent" }), { field: "priority" });
  for (const dueDate of ["2026-02-30", "2026-13-01", "tomorrow", 5]) {
    assert.throws(() => make({ title: "a", dueDate }), { field: "dueDate" });
  }
  assert.equal(make({ title: "a", dueDate: "2028-02-29" }).dueDate, "2028-02-29");
});

test("completing sets the time, reopening clears it", () => {
  const done = updateTodo(make({ title: "a" }), { done: true }, { now });
  assert.equal(done.completedAt, now.toISOString());
  const later = new Date("2026-05-05T00:00:00Z");
  assert.equal(updateTodo(done, { title: "b" }, { now: later }).completedAt, now.toISOString());
  assert.equal(updateTodo(done, { done: false }, { now: later }).completedAt, null);
});

test("an update leaves the original and the fixed fields alone", () => {
  const todo = make({ title: "a", dueDate: "2026-03-01" });
  const next = updateTodo(todo, { id: "2", createdAt: "x", dueDate: null }, { now });
  assert.equal(next.id, "1");
  assert.equal(next.createdAt, todo.createdAt);
  assert.equal(next.dueDate, null);
  assert.equal(todo.dueDate, "2026-03-01");
});
