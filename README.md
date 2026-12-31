# forge-playground

A small todo app: a Vue page, an Express API, and a JSON file to keep the todos in.

```bash
npm ci
npm run build && npm start   # http://localhost:3000
```

While developing, run `npm run dev:api` and `npm run dev:web` side by side, and open the address Vite prints.

| Command | What it does |
| --- | --- |
| `npm test` | Tests of the rules, the store and what the page shows. Needs no packages. |
| `npm run test:api` | Tests of the HTTP API. Needs `npm ci`. |

`PORT` changes the port and `TODO_FILE` the file (default `data/todos.json`). There is no login, so the server only listens on this machine.
