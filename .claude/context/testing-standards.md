# testing-standards

Conventions for writing tests for the Taskr API.

Rules:
1. Test files must follow the naming convention `<resource>.test.js`, in lowercase (e.g. `tasks.test.js`, `projects.test.js`).
2. Tests use Jest and supertest, run against an in-memory SQLite database — no external setup is required.
3. Each test suite must cover the happy path and at least two error cases for every endpoint.
4. Test descriptions must be plain English describing what the endpoint does, not implementation detail (e.g. `'rejects a task with no title'` rather than `'returns 400 when title is undefined'`).
5. The test suite must be runnable with `npm test` with no other setup required.
