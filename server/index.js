import { fileURLToPath } from "node:url";

import { createApp } from "./app.js";
import { createStore } from "./store.js";

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));

const port = Number(process.env.PORT ?? 3000);
const store = await createStore({ file: process.env.TODO_FILE ?? path("../data/todos.json") });

// This machine only: there is no login.
createApp(store, { webRoot: path("../dist") }).listen(port, "127.0.0.1", (err) => {
  if (err) {
    throw err;
  }
  console.log(`Todo app on http://localhost:${port}`);
});
