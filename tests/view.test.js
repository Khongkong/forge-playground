import assert from "node:assert/strict";
import { test } from "node:test";

import { countTodos, visibleTodos } from "../web/src/view.js";

const todo = (title, more) => ({
  title,
  done: false,
  priority: "normal",
  dueDate: null,
  createdAt: "2026-01-01T00:00:00.000Z",
  ...more,
});
const titles = (todos) => todos.map(({ title }) => title);

test("filters by state", () => {
  const todos = [todo("a"), todo("b", { done: true })];
  assert.deepEqual(titles(visibleTodos(todos)).sort(), ["a", "b"]);
  assert.deepEqual(titles(visibleTodos(todos, { filter: "open" })), ["a"]);
  assert.deepEqual(titles(visibleTodos(todos, { filter: "completed" })), ["b"]);
  assert.deepEqual(countTodos(todos), { all: 2, open: 1, completed: 1 });
});

test("search finds every word, in any order and case", () => {
  const todos = [todo("Buy oat milk"), todo("Buy bread")];
  assert.deepEqual(titles(visibleTodos(todos, { search: " MILK buy " })), ["Buy oat milk"]);
  assert.deepEqual(titles(visibleTodos(todos, { search: "tea" })), []);
});
