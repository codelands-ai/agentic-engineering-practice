# api-conventions

Conventions for adding a new API endpoint to the Taskr API, per the target structure for the planned refactor (see "Project" and "Architecture" in CLAUDE.md). Follow these when adding or modifying routes, even though the current codebase has not yet been migrated to this structure.

Rules:
1. New routes belong in a dedicated file under `src/routes/` — do not add route logic to `routes.js`.
2. Each route file exports a named Express `Router` (e.g. `module.exports = router;` with `const router = express.Router()`).
3. The route file's name must match the resource name, lowercase and plural (e.g. `tasks.js` for the `/tasks` resource, `projects.js` for `/projects`).
4. Every route handler must call a corresponding function in `src/services/` rather than containing business logic directly. The handler's job is to parse the request, call the service, and shape the response — not to query the database or implement validation/business rules itself.
5. Errors must be passed to Express's `next` function with a status code and message object (e.g. `next({ status: 404, message: 'Task not found' })`), not handled with ad hoc `res.status(...).json(...)` error responses inside the route handler.
6. Every new route file must be registered in `src/index.js` using `app.use('<resource-path>', <importedRouter>)`.
