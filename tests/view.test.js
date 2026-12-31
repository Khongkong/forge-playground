import assert from "node:assert/strict";
import { test } from "node:test";

import { countTodos, dueState, localDate, visibleTodos } from "../web/src/view.js";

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

test("the most urgent comes first", () => {
  const todos = [
    todo("completed", { done: true, dueDate: "2026-01-01" }),
    todo("no date"),
    todo("no date, high", { priority: "high" }),
    todo("later", { dueDate: "2026-03-01", priority: "high" }),
    todo("sooner", { dueDate: "2026-02-01", priority: "low" }),
    todo("no date, older", { createdAt: "2025-01-01T00:00:00.000Z" }),
  ];
  const order = ["sooner", "later", "no date, high", "no date, older", "no date", "completed"];
  assert.deepEqual(titles(visibleTodos(todos)), order);
  assert.equal(todos[0].title, "completed", "the list itself is not reordered");
});

test("a due date is overdue only after its day", () => {
  const due = (dueDate, done = false) => dueState(todo("a", { dueDate, done }), "2026-02-10");
  assert.equal(due("2026-02-09"), "overdue");
  assert.equal(due("2026-02-10"), "today");
  assert.equal(due("2026-02-11"), "upcoming");
  assert.equal(due("2026-02-09", true), null);
  assert.equal(due(null), null);
});

test("today is the user's date, not the one in UTC", () => {
  assert.equal(localDate(new Date(2026, 0, 5, 0, 30)), "2026-01-05");
  assert.equal(localDate(new Date(2026, 10, 25, 23, 30)), "2026-11-25");
});
