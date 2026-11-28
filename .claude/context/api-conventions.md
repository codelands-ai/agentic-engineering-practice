# api-conventions

Conventions for adding a new API endpoint to the Taskr API. Follow these when adding or modifying routes. See "Architecture" in CLAUDE.md for the layer layout.

Rules:
1. Each resource gets its own route file under `src/routes/`, a service under `src/services/` and a query module under `src/db/queries/`. Layering is strictly `routes -> services -> db/queries`; never import upward.
2. Each route file exports a named Express `Router` (e.g. `module.exports = router;` with `const router = express.Router()`).
3. File names are kebab-case and match the resource (lowercase, plural): `routes/tasks.js`, `services/tasks-service.js`, `db/queries/tasks-queries.js`.
4. Every route handler must call a corresponding function in `src/services/` rather than containing business logic directly. The handler's job is to parse the request, call the service, and shape the response — not to query the database or implement validation/business rules itself. SQL lives only in `src/db/queries/`.
5. Errors are signalled by throwing from the service with `createHttpError(status, message)` (`src/utils/http-error.js`). Express 5 forwards sync throws and async rejections to `src/middleware/error-handler.js`, so handlers contain no try/catch and no ad hoc `res.status(...).json(...)` error responses. Passing `next({ status, message })` is equivalent.
6. Register every new route file in `src/routes/index.js`. Routers are mounted without a prefix and declare their full paths, because some resources span prefixes (e.g. `/tasks/:id/comments`).
