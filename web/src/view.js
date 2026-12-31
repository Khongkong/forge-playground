/** What the page shows for a list of todos. No Vue in here, so it is tested without packages. */

export const FILTERS = ["all", "open", "completed"];

const KEEP = {
  all: () => true,
  open: (todo) => !todo.done,
  completed: (todo) => todo.done,
};

export function visibleTodos(todos, { filter = "all", search = "" } = {}) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return todos.filter(
    (todo) => KEEP[filter](todo) && words.every((word) => todo.title.toLowerCase().includes(word)),
  );
}

export function countTodos(todos) {
  const completed = todos.filter((todo) => todo.done).length;
  return { all: todos.length, open: todos.length - completed, completed };
}
