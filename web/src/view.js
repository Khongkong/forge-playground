/** What the page shows for a list of todos. No Vue in here, so it is tested without packages. */

export const FILTERS = ["all", "open", "completed"];

const KEEP = {
  all: () => true,
  open: (todo) => !todo.done,
  completed: (todo) => todo.done,
};

const PRIORITY_ORDER = { high: 0, normal: 1, low: 2 };
const NO_DATE = "9999-12-31";

/** Open before completed, then the earliest due date, then priority, then the oldest. */
function byUrgency(a, b) {
  return (
    Number(a.done) - Number(b.done) ||
    (a.dueDate ?? NO_DATE).localeCompare(b.dueDate ?? NO_DATE) ||
    PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] ||
    a.createdAt.localeCompare(b.createdAt)
  );
}

export function visibleTodos(todos, { filter = "all", search = "" } = {}) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return todos
    .filter(
      (todo) =>
        KEEP[filter](todo) && words.every((word) => todo.title.toLowerCase().includes(word)),
    )
    .sort(byUrgency);
}

/** The calendar date of `now` where the user is, as `YYYY-MM-DD`. */
export function localDate(now) {
  const two = (number) => String(number).padStart(2, "0");
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

/** `overdue`, `today`, `upcoming`, or null when there is no date to keep. */
export function dueState(todo, today) {
  if (todo.done || !todo.dueDate) {
    return null;
  }
  if (todo.dueDate === today) {
    return "today";
  }
  return todo.dueDate < today ? "overdue" : "upcoming";
}

export function countTodos(todos) {
  const completed = todos.filter((todo) => todo.done).length;
  return { all: todos.length, open: todos.length - completed, completed };
}
