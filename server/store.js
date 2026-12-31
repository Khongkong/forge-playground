import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

import { createTodo, updateTodo } from "../shared/todo.js";

/** Keeps todos in memory and, when given a file, writes every change to it. */
export async function createStore({ file, now = () => new Date(), newId = randomUUID } = {}) {
  let todos = file ? await load(file) : [];
  let writing = Promise.resolve();

  // Changes are saved one after another, and only kept in memory once they are on disk.
  function change(next) {
    const result = writing.then(async () => {
      const { list, value } = next(todos);
      if (file && list !== todos) {
        await save(file, list);
      }
      todos = list;
      return value;
    });
    writing = result.catch(() => {});
    return result;
  }

  return {
    list: () => todos.map((todo) => ({ ...todo })),

    add: (input) =>
      change((list) => {
        const todo = createTodo(input, { id: newId(), now: now() });
        return { list: [...list, todo], value: todo };
      }),

    /** The changed todo, or null when there is none with this id. */
    update: (id, changes) =>
      change((list) => {
        const found = list.find((todo) => todo.id === id);
        if (!found) {
          return { list, value: null };
        }
        const todo = updateTodo(found, changes, { now: now() });
        return { list: list.map((other) => (other.id === id ? todo : other)), value: todo };
      }),

    remove: (id) =>
      change((list) => {
        const rest = list.filter((todo) => todo.id !== id);
        const removed = rest.length < list.length;
        return { list: removed ? rest : list, value: removed };
      }),

    /** How many were removed. */
    clearCompleted: () =>
      change((list) => {
        const rest = list.filter((todo) => !todo.done);
        const removed = list.length - rest.length;
        return { list: removed > 0 ? rest : list, value: removed };
      }),
  };
}

async function load(file) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (err) {
    if (err.code === "ENOENT") {
      return [];
    }
    throw new Error(`Cannot read the todos in ${file}`, { cause: err });
  }
}

// Written next to the file and moved over it, so a crash never leaves half a file.
async function save(file, todos) {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(`${file}.tmp`, JSON.stringify(todos, null, 2));
  await rename(`${file}.tmp`, file);
}
