# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Taskr API — a REST API for task management (users, projects, tasks, comments, tags). Node.js + Express 5 + SQLite (`better-sqlite3`), tested with Jest + supertest.

This repo is used for agentic engineering exercises.

## Commands

```bash
npm install          # install deps
npm run db:seed       # create schema + seed sample data into taskr.db (no-ops if already seeded)
npm run db:reset       # delete taskr.db and re-seed
npm start              # run the server (node src/index.js)
npm run dev            # run with --watch (Node 18+)
npm test               # run full Jest suite
npm run test:watch      # Jest watch mode
```

Run a single test file: `npx jest tests/tasks.test.js`
Run a single test by name: `npx jest -t "returns 404 for unknown id"`

There is no lint script configured.

Tests run against an in-memory SQLite DB (`NODE_ENV=test` → `src/db/connection.js` uses `:memory:`), so `npm test` needs no prior seeding. Each test file calls `createSchema(db)` from `tests/schema.js` (a duplicate of the schema in `src/db/seed.js`) and wipes rows in `beforeEach`.

Jest's `testMatch` is `tests/*.test.js`. Test files are named `<resource>.test.js` (e.g. `tasks.test.js`); `tests/schema.js` is a helper, not a test.

## Folder structure

```
src/
  index.js              app setup / entrypoint
  routes/               HTTP layer: one router per resource
  services/             validation + business rules
  db/
    connection.js       the single better-sqlite3 connection
    seed.js             schema + sample data
    queries/            all SQL, one module per resource
  middleware/           authenticate, request-logger, error-handler
  utils/                constants, validation, helpers, http-error, send-email
tests/                  <resource>.test.js + schema.js helper
```

**Routes call services, services call queries, queries call the database connection.** Each layer only talks to the one directly below it. Never import upward (queries never import services, services never import routes), and never skip a layer (routes never touch queries or the connection).

## Naming conventions

All files use kebab-case (lowercase words separated by hyphens), with no camelCase or PascalCase file names.

- Routes: `<resource>.js`, e.g. `routes/tasks.js`
- Services: `<resource>-service.js`, e.g. `services/tasks-service.js`
- Queries: `<resource>-queries.js`, e.g. `db/queries/tasks-queries.js`
- Tests: `<resource>.test.js`, e.g. `tests/tasks.test.js`
- Resource names are lowercase and plural. Multi-word names stay kebab-case.

## Architecture

- **`src/index.js`** — Express app setup/entrypoint. Exports `app`; listens only when run directly.
- **`src/routes/`** — one Express `Router` per resource (`users.js`, `projects.js`, `tasks.js`, `comments.js`, `tags.js`) plus `root.js` (`GET /`, `GET /health`, `POST /webhooks/task-update`). `index.js` mounts them all with no prefix; routers declare full paths because some span prefixes (`/tasks/:id/comments`, `/tasks/:id/tags`). Handlers only parse the request, call a service and shape the response.
- **`src/services/`** — `<resource>-service.js`: validation and business rules. Services throw errors built with `createHttpError(status, message)`; Express 5 forwards them to the error handler, so handlers have no try/catch. `users-service.js` also sends the welcome email via `utils/send-email.js`.
- **`src/db/queries/`** — `<resource>-queries.js`: the only place SQL lives.
- **`src/db/connection.js`** — the single `better-sqlite3` connection. Picks `:memory:` when `NODE_ENV=test`, otherwise `DB_PATH` env var or `taskr.db` (relative to cwd).
- **`src/db/seed.js`** — schema creation + sample data (runs on require; `npm run db:seed`).
- **`src/middleware/`** — `authenticate.js` (stub static `x-api-key` check, `API_KEY` env var or `dev-key`; only applied to the two `DELETE` routes `/users/:id` and `/projects/:id`), `request-logger.js`, `error-handler.js`.
- **`src/utils/`** — `constants.js` (`PORT`, pagination defaults, `VALID_TASK_STATUSES`, `EMAIL_FROM`), `validation.js`, `helpers.js` (general helpers incl. `paginate`, `formatError`), `http-error.js`, `send-email.js` (console stub).

### Data model

`users` ← `projects` (via `owner_id`) ← `tasks` (via `project_id`, `assignee_id`) ← `comments`, and a `tags` ↔ `tasks` many-to-many via `task_tags`. Task `status` is constrained to `active` / `completed` / `archived` at the DB level (`CHECK`) and again in app code (`VALID_TASK_STATUSES` in `src/utils/constants.js`) — keep both in sync if status values ever change.

If you change the schema, update both `src/db/seed.js` and `tests/schema.js` (two independent copies).

## Never do these things

- Never put SQL in routes or services — it belongs in `src/db/queries/`.
- Never put business logic or validation in route handlers — it belongs in `src/services/`.
- Never add utility functions to `src/utils/helpers.js` without first checking if they belong in a more specific module.

## Verification

After completing any significant change, run `/verify-app` (`.claude/commands/verify-app.md`) before committing. Do not commit if any tests are failing. The test suite uses Supertest and covers all API endpoints, so a passing run confirms the full application is working correctly.

## Context files

- `.claude/context/api-conventions.md` — read for any task involving API routes or endpoints.
- `.claude/context/testing-standards.md` — read for any task involving tests or test coverage.

## Active plugins

- `codelands-ai/codelands-standards` (`codelands-standards@codelands-standards-marketplace`, enabled in `.claude/settings.json`) — its conventions apply to all code in this project.
- Use its `codelands-standards:api-endpoints` skill when adding new routes.

## Custom slash commands

- `.claude/commands/verify-app.md` — runs the full test suite serially (`npm test -- --runInBand`) and fixes failures until all pass.
- `.claude/commands/commit-push-pr.md` — commits staged changes, pushes the current branch, and opens a PR via `gh pr create --fill`.
