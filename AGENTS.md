# Working in this repository

- `shared/todo.js`: the rules for a todo, used by the server and the page.
- `server/store.js`: keeps the todos and writes them to a file. `server/app.js`: the HTTP API.
- `web/src/view.js`: filtering, sorting and dates. `web/src/*.vue`: the page itself.

## Tests

- Run `node --test`. It must pass without `npm ci`, so files under `tests/` may only import Node's own modules and files that do the same: not `server/app.js`, not `.vue` files.
- Put logic in `shared/`, `server/store.js` or `web/src/view.js`, where it can be tested this way. Keep `server/app.js` and the `.vue` files thin.
- A change to the HTTP API also needs a test in `e2e/api.spec.js`. CI runs it, together with the build.
- Every change of behaviour comes with a test.

## Conventions

- ES modules, plain JavaScript, two spaces, double quotes.
- Do not add packages or change `package.json`, `package-lock.json` or `.github/`.
- Validate input in `shared/todo.js` only, by throwing `ValidationError`.
