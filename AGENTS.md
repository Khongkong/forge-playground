# Working in this repository

- `shared/todo.js`: the rules for a todo, used by the server and the page.
- `server/store.js`: keeps the todos and writes them to a file. `server/app.js`: the HTTP API.
- `web/src/view.js`: filtering, sorting and dates. `web/src/*.vue`: the page itself.

## Tests

- Run `node --test`. The packages in `package-lock.json` are installed, so tests may use them.
- Put logic in `shared/`, `server/store.js` or `web/src/view.js`, where it is easy to test. Keep `server/app.js` and the `.vue` files thin.
- A change to the HTTP API also needs a test in `e2e/api.spec.js`. CI runs it, together with the build.
- Every change of behaviour comes with a test.

## Conventions

- ES modules, plain JavaScript, two spaces, double quotes.
- Do not add packages or change `package.json`, `package-lock.json` or `.github/`.
- Validate input in `shared/todo.js` only, by throwing `ValidationError`.
