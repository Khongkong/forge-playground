/** Rules for a todo. No dependencies: used by the server, the web page and the tests. */

export const MAX_TITLE_LENGTH = 120;
export const PRIORITIES = ["low", "normal", "high"];

export class ValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.name = "ValidationError";
    this.field = field;
  }
}

function cleanTitle(value) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new ValidationError("title", "Title is required");
  }
  const title = value.trim();
  if (title.length > MAX_TITLE_LENGTH) {
    throw new ValidationError("title", `Title must be at most ${MAX_TITLE_LENGTH} characters`);
  }
  return title;
}

function cleanPriority(value) {
  if (!PRIORITIES.includes(value)) {
    throw new ValidationError("priority", `Priority must be one of: ${PRIORITIES.join(", ")}`);
  }
  return value;
}

/** A calendar date, `YYYY-MM-DD`, or null for none. */
function cleanDueDate(value) {
  if (value === null || value === "") {
    return null;
  }
  const valid =
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) &&
    new Date(`${value}T00:00:00Z`).toISOString().startsWith(value);
  if (!valid) {
    throw new ValidationError("dueDate", "Due date must be a real date, as YYYY-MM-DD");
  }
  return value;
}

function cleanDone(value) {
  if (typeof value !== "boolean") {
    throw new ValidationError("done", "Done must be true or false");
  }
  return value;
}

const CLEAN = {
  title: cleanTitle,
  priority: cleanPriority,
  dueDate: cleanDueDate,
  done: cleanDone,
};

export function createTodo(input, { id, now }) {
  return {
    id,
    title: cleanTitle(input?.title),
    done: false,
    priority: cleanPriority(input?.priority ?? "normal"),
    dueDate: cleanDueDate(input?.dueDate ?? null),
    createdAt: now.toISOString(),
    completedAt: null,
  };
}

/** Returns a changed copy. Fields that cannot be edited are ignored. */
export function updateTodo(todo, changes, { now }) {
  const next = { ...todo };
  for (const [field, clean] of Object.entries(CLEAN)) {
    if (changes?.[field] !== undefined) {
      next[field] = clean(changes[field]);
    }
  }
  if (next.done !== todo.done) {
    next.completedAt = next.done ? now.toISOString() : null;
  }
  return next;
}
