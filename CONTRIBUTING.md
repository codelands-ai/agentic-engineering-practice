# Contributing to Taskr API

## Set up the development environment

### Prerequisites

- **Git**
- **Node.js 20 or later**, which includes npm (`better-sqlite3` does not support older versions)

You don't need a database server. SQLite runs inside the app and stores its data in a local file.

### From a fresh clone

```bash
git clone https://github.com/codelands-ai/agentic-engineering-practice.git
cd agentic-engineering-practice
npm install
npm run db:seed    # creates taskr.db with sample data
npm test           # confirm everything passes before you change anything
npm run dev        # starts the server and restarts it when files change
```

Then open <http://localhost:3000/health> to check that the server is running.

`npm run db:seed` does nothing if the database already has data. To start over, run `npm run db:reset`. That script uses `rm`, so on Windows, if `rm` isn't found, delete `taskr.db` yourself and run `npm run db:seed`.

### Environment variables

All are optional.

| Variable  | Default    | Purpose |
|-----------|------------|---------|
| `PORT`    | `3000`     | Port the server listens on |
| `DB_PATH` | `taskr.db` | Database file, relative to the directory you run from |
| `API_KEY` | `dev-key`  | Value expected in the `x-api-key` header on `DELETE /users/:id` and `DELETE /projects/:id` |

## Project layout

```
src/
  index.js       app setup and entry point
  routes/        HTTP layer, one router per resource
  services/      validation and business rules
  db/queries/    all SQL
  middleware/    authentication, request logging, error handling
  utils/         constants and shared helpers
tests/           <resource>.test.js files, plus the schema.js helper
```

Routes call services, services call queries, and queries call the database connection. Don't skip a layer or import upward. [CLAUDE.md](CLAUDE.md) has the full architecture and naming rules.

If you change the database schema, update both `src/db/seed.js` and `tests/schema.js`. They are separate copies.

## Run the tests

```bash
npm test                                  # full suite
npm run test:watch                        # re-run on changes
npx jest tests/tasks.test.js              # one file
npx jest -t "returns 404 for unknown id"  # tests matching a name
```

Tests use Jest and Supertest against an in-memory database, so they need no seeding and don't touch `taskr.db`.

### What a passing run looks like

The run ends with a summary like this:

```
Test Suites: 6 passed, 6 total
Tests:       56 passed, 56 total
Snapshots:   0 total
Time:        1.741 s
Ran all test suites.
```

The counts will grow as tests are added, and the time will vary. What matters is that nothing is reported as `failed`. You'll also see many `console.log` and `console.error` blocks above the summary. These are expected, even in a passing run: the app logs requests, and many tests trigger errors on purpose. Judge the run by the summary.

When you add or change an endpoint, cover the success case and at least two error cases. See [testing standards](.claude/context/testing-standards.md).

## Verify with `/verify-app`

`/verify-app` is a [Claude Code](https://claude.com/claude-code) command, defined in [.claude/commands/verify-app.md](.claude/commands/verify-app.md). It runs the suite serially, fixes failures, repeats until everything passes, and reports the result.

**Run it after any significant change, before you commit.**

If you aren't using Claude Code, run the same tests yourself and fix any failures:

```bash
npm test -- --runInBand
```

## Do not commit with failing tests

**Never commit while any test is failing.** Fix the code first. Change a test only if the test itself is wrong.

## Commit messages

Use the [Conventional Commits](https://www.conventionalcommits.org/) format: a type, a colon, and a short description.

```
<type>: <description>
```

| Type       | Use for |
|------------|---------|
| `feat`     | A new feature |
| `fix`      | A bug fix |
| `refactor` | A code change that neither adds a feature nor fixes a bug |
| `chore`    | Maintenance, such as dependencies or configuration |

For example: `fix: return 404 for an unknown task id`

Older commits in the history don't follow this format. Use it for new ones.

In Claude Code, [`/commit-push-pr`](.claude/commands/commit-push-pr.md) writes a message in this format for your staged changes, then commits, pushes, and opens a pull request.
