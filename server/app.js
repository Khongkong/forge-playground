import express from "express";

import { ValidationError } from "../shared/todo.js";

export function createApp(store, { webRoot } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "10kb" }));

  const notFound = (res) => res.status(404).json({ error: "Todo not found" });

  app.get("/api/todos", (_req, res) => {
    res.json(store.list());
  });

  app.post("/api/todos", async (req, res) => {
    res.status(201).json(await store.add(req.body));
  });

  app.patch("/api/todos/:id", async (req, res) => {
    const todo = await store.update(req.params.id, req.body);
    return todo ? res.json(todo) : notFound(res);
  });

  app.delete("/api/todos/completed", async (_req, res) => {
    res.json({ removed: await store.clearCompleted() });
  });

  app.delete("/api/todos/:id", async (req, res) => {
    return (await store.remove(req.params.id)) ? res.status(204).end() : notFound(res);
  });

  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  if (webRoot) {
    app.use(express.static(webRoot));
  }

  app.use((err, _req, res, _next) => {
    if (err instanceof ValidationError) {
      return res.status(400).json({ error: err.message, field: err.field });
    }
    // Errors of the JSON parser carry a status of their own.
    if (err.status >= 400 && err.status < 500) {
      return res.status(err.status).json({ error: "The request could not be read" });
    }
    console.error(err);
    return res.status(500).json({ error: "Something went wrong" });
  });

  return app;
}
