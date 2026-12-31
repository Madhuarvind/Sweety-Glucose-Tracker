# Sweety — Blood Glucose Tracker

Sweety is a small full-stack glucose journal for the Kenpath Junior Full Stack Developer assignment. Patients can register, sign in, record up to four glucose readings each day, edit or delete them, and review daily, month-to-date and previous-month reports.

**Final verification:** [CI run 8 — passed](https://github.com/Madhuarvind/Sweety-Glucose-Tracker/actions/runs/52790114750) · 20 automated tests passed · Docker smoke test passed · [Evaluation](docs/Evaluation.md) · [Actual screenshots](https://github.com/Madhuarvind/Sweety-Glucose-Tracker/actions/runs/52790114750/artifacts/18257895327)

## Tech stack

React + Vite, Node.js 22 + Express, PostgreSQL, bcrypt, JWT, Node test runner and Supertest. PostgreSQL is used instead of MongoDB because the assignment explicitly specifies it.

## Quick start (local)

Prerequisites: Node.js 22+, npm, Git and PostgreSQL 16 (or Docker).

```sh
git clone https://github.com/Madhuarvind/Sweety-Glucose-Tracker.git
cd Sweety-Glucose-Tracker
npm ci
```

Copy the environment template: on PowerShell, run `Copy-Item .env.example .env`; on macOS/Linux, run `cp .env.example .env`.

Generate a JWT secret with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` and paste it into JWT_SECRET in .env. Keep this file private. Review DATABASE_URL and the other local settings. The example uses local-only credentials.

### Database option A: Docker

```sh
docker compose up -d db
npm run db:setup
npm run db:seed
```

Wait for the database to be healthy (`docker compose ps`) before setup.

### Database option B: Existing PostgreSQL

Create a database named sweety and a login role with access to it (or update DATABASE_URL to your existing local development database). Run `npm run db:setup` and `npm run db:seed`. Setup is idempotent and does not drop tables. Seed creates synthetic data for demo@example.com and does not overwrite existing readings. The password is the local DEMO_PASSWORD in .env.

### Run the app

In two terminals at the repository root:

```sh
npm run dev:server
```

```sh
npm run dev:client
```

Open http://localhost:5173. The dev proxy uses port 3000 for Express. If you change PORT, update client/vite.config.js as well.

### Run a production-style build locally

```sh
npm run build
npm start
```

Open http://localhost:3000. Express serves the built React client.

### Optional all-in-one Docker

With .env configured, run `docker compose --profile app up --build -d`. Open http://localhost:3000. To seed demo data, run `docker compose --profile app exec app npm run db:seed`. Docker Compose is designed for local development, not production.

## Tests

The unit tests cover date validation, previous-month boundaries, input validation, exact glucose boundaries, chart aggregation, calendar navigation and CSV formatting. The integration tests cover authentication, bcrypt, isolation, CRUD, duplicate concurrency, pagination, report math and month-series ownership against PostgreSQL.

Create a separate test database and configure TEST_DATABASE_URL. With the default Docker settings:

```sh
docker compose exec db createdb -U sweety sweety_test
npm test
npm run build
```

If the test database already exists, skip createdb. For native PostgreSQL create sweety_test using your local database admin. Integration tests create and drop only their own randomly named schema, not the main application tables. For pure helper tests without PostgreSQL or npm dependencies, run `node --test server/tests/dates.test.js`.

For optional automated browser verification, use a **disposable, freshly seeded** app database (the browser test adds and deletes a reading and creates a test user). Stop other app instances first:

```sh
npm run build
npx playwright install chromium
npm run test:browser
```

The browser test starts the built app on port 3000 and saves actual screenshots to artifacts/screenshots/. On GitHub Actions, Verify Sweety runs backend and client helper tests, builds the frontend, seeds an isolated database, runs the browser scenarios, uploads screenshots and the lockfile, then smoke-tests Docker Compose on alternate local ports.

See [test cases](docs/Test-Cases.md), [verification evidence](docs/Verification.md), and the [demo checklist](docs/Demo-Checklist.md). Test cases are not proof of a passing run; check the actual terminal/CI output.

## Features and data model

- Registration/login with bcrypt hashes and two-hour signed JWT sessions.
- Owner-filtered reading queries; no client-provided user ID is trusted.
- Exactly four permitted slots; a database unique constraint prevents duplicates even for concurrent requests.
- Readings CRUD and server-side validation; friendly UI feedback.
- Daily statistics plus slot list, month-to-date and entire previous calendar month.
- Empty reports have null statistics and a zero count, not fabricated values.
- Optional pagination, monthly trend chart with daily average/range, date navigation and CSV export.
- Recording coverage based on actual logged dates; no guessed or clinical interpretation of missing readings.
- Docker Compose setup; automated smoke verification is part of CI.

See [API reference](docs/API.md) and [ER diagram](docs/ER-Diagram.md).

## Project documentation

[Requirements](docs/Requirements.md) · [Project plan](docs/Project-Plan.md) · [Sprint plan](docs/Sprint-Plan.md) · [Progress tracker](docs/Progress-Tracker.md) · [Final evaluation](docs/Evaluation.md) · [Submission checklist](docs/Submission-Checklist.md) · [Engineering walkthrough](docs/Engineering-Walkthrough.md)

## Notes and assumptions

- Dates use YYYY-MM-DD with an application calendar timezone (APP_TIME_ZONE, default Asia/Kolkata). Reports use calendar dates rather than timestamp conversions. The selected date cannot be in the future. The previous month is based on the selected date, not the current date.
- A fifth attempted reading returns the maximum-four message; a duplicate on a partially filled day returns the duplicate-slot message. Database uniqueness and the four-slot CHECK enforce both rules.
- Registration uses case-normalized email, minimum 8 characters and bcrypt's 72-byte limit. The UI keeps the expiring JWT in sessionStorage; signing out clears it from the tab. Production hardening would include HTTPS, HttpOnly secure cookies with CSRF protection, rate limiting and token revocation, monitoring and deeper accessibility review.
- This is a recording and reporting tool, not clinical advice or a production medical system. Use synthetic data only.
- With more time: broader automated browser and accessibility tests, migrations and production security review. No unnecessary AI service is required for this assignment.
- Verification status: [final CI run 8](https://github.com/Madhuarvind/Sweety-Glucose-Tracker/actions/runs/52790114750) passed 14 backend tests, 3 client helper tests, 3 browser scenarios, the React build, schema and seed, locked installation, and multi-stage Docker Compose smoke test. No public deployment is claimed.

## Screenshots and demo

Download [nine final application screenshots](https://github.com/Madhuarvind/Sweety-Glucose-Tracker/actions/runs/52790114750/artifacts/18257895327) (login, dashboard, validation, history, reports, signup, mobile, trends and export), or record a 2–3 minute walkthrough using the [demo checklist](docs/Demo-Checklist.md). All screenshots are from the running application with synthetic data. The dependency lockfile is committed at the repository root. Use `npm ci` for reproducible installs.

## Enhanced version

Use the monthly trend panel to switch periods, inspect exact recorded-day statistics and expand the accessible table. The CSV export includes only date, slot and value for the selected report period. All report data is authenticated and user-scoped. Missing days are not interpolated. The earlier passing runs and fixes are retained in the verification history. The final optimized build passed all automated checks in run 8. Review the app personally before submitting.

## Engineering decisions

- Report generation uses one indexed, user-scoped date-range query; all report statistics and chart/export data come from the same query snapshot. At most 248 rows can match. No runtime speed benchmark is claimed.
- The frontend fetches the resource needed by the active view. Dashboard and Reports reuse the same report response; history is requested only when needed. Cancelled requests do not overwrite current state.
- The committed lockfile pins the workspace dependency graph. CI and the multi-stage Docker image use `npm ci`; the runtime image installs only production dependencies.
- The API uses strict integer pagination parameters, no-store response headers for private data, and basic anti-framing and referrer safeguards. These are not a substitute for a full production security review.
