# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Taskr API — a REST API for task management (users, projects, tasks, comments, tags). Node.js + Express 5 + SQLite (`better-sqlite3`), tested with Jest + supertest.

This repo is a deliberately messy practice/training codebase for agentic engineering exercises. Many files contain intentional smells (inline comments call them out explicitly: circular dependencies, misplaced helpers, inconsistent layering, dead files). These structural problems are intentional and slated to be addressed in a future refactor — do not "clean up" these smells as a side effect of unrelated work unless a task specifically asks to address them.

## Commands

```bash
npm install          # install deps
npm run db:seed       # create schema + seed sample data into taskr.db (no-ops if already seeded)
npm run db:reset       # delete taskr.db and re-seed
npm start              # run the server (node index.js)
npm run dev            # run with --watch (Node 18+)
npm test               # run full Jest suite
npm run test:watch      # Jest watch mode
```

Run a single test file: `npx jest tests/tasks.test.js`
Run a single test by name: `npx jest -t "returns 404 for unknown id"`

There is no lint script configured.

Tests run against an in-memory SQLite DB (`NODE_ENV=test` → `DB.js` uses `:memory:`), so `npm test` needs no prior seeding. Each test file calls `createSchema(db)` from `tests/schema.js` (a duplicate of the schema in `db/seed.js`) and wipes rows in `beforeEach`.

Jest's `testMatch` is configured in `package.json` to explicitly list `tests/*.test.js`, `tests/userTest.js`, and `tests/test-projects.js` — these last two don't follow the `*.test.js` naming convention, so a new test file must either be named `*.test.js` or be added explicitly to `testMatch`.

Test files should follow the `<resource>.test.js` naming convention (e.g. `tasks.test.js`). The inconsistent naming currently in `tests/` (`userTest.js`, `test-projects.js`) is a known problem that will be standardized — don't follow it as a precedent for new files.

## Architecture

- **`index.js`** — Express app setup/entrypoint. Note two routes (`/`, `/webhooks/task-update`) are defined directly here rather than in `routes.js`.
- **`routes.js`** — nearly all routes for every resource (users, projects, tasks, comments, tags) live in this single file. Most handlers query `db` directly inline (no repository layer, no shared validation middleware) — this is intentional per the file's own header comment, not an oversight to "fix" silently.
- **`UserController.js`** — the one resource (users) that got partially extracted into a controller; every other resource stays inline in `routes.js`. This inconsistency is intentional.
- **`DB.js`** — the single `better-sqlite3` connection. Picks `:memory:` when `NODE_ENV=test`, otherwise `DB_PATH` env var or `taskr.db`. Also exports a couple of ad hoc query helpers (`getUserById`, `getProjectById`) that arguably belong in a repository layer.
- **`get-tasks.js`**, **`projectHelpers.js`** — standalone query helpers for tasks/projects, used by `routes.js`.
- **`projectHelpers.js`** has a deliberate circular dependency: it lazily `require()`s `getTasksForProject` back out of `routes.js` inside a function body (not at module top) specifically to avoid a load-order crash. Don't "fix" this by hoisting the require to the top of the file — that reintroduces the circular-import crash it was written to avoid.
- **`auth.js`** — a stub `authenticate` middleware checking a static `x-api-key` header (`API_KEY` env var or `dev-key`), not real JWT/session auth. Only applied to the two `DELETE` routes (`/users/:id`, `/projects/:id`).
- **`middleware.js`** — request logger + a generic error handler, both expected to eventually split into separate files.
- **`misc/constants.js`** — shared constants (`PORT`, pagination defaults, `VALID_TASK_STATUSES`) plus a couple of helpers (`formatError`, `paginate`) that logically belong in `utils.js` instead.
- **`misc/oldRoutes.js`**, **`misc/temp.js`** — dead/unused code kept around on purpose (see their header comments); not wired into the app.
- **`db/seed.js`** vs **`tests/schema.js`** — two independent copies of the same table schema (production seed script vs. test setup). If you change the schema, update both.

### Data model

`users` ← `projects` (via `owner_id`) ← `tasks` (via `project_id`, `assignee_id`) ← `comments`, and a `tags` ↔ `tasks` many-to-many via `task_tags`. Task `status` is constrained to `active` / `completed` / `archived` at the DB level (`CHECK`) and again in app code (`VALID_TASK_STATUSES` in `misc/constants.js`) — keep both in sync if status values ever change.

## Never do these things

- Never add route logic to `routes.js` — it is already too large; any new routes belong in a dedicated route file.
- Never add utility functions to `utils.js` without first checking if they belong in a more specific module.
- Never import code from the `misc` directory — that code is dead and scheduled for removal.

## Context files

- `.claude/commands/api-conventions.md` — read for any task involving API routes or endpoints.
- `.claude/commands/testing-standards.md` — read for any task involving tests or test coverage.

## Custom slash commands

- `.claude/commands/commit-push-pr.md` — commits staged changes, pushes the current branch, and opens a PR via `gh pr create --fill`.
