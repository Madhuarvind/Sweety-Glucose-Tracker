# Verification evidence

Date: 29 December 2026.

## Automated results

[GitHub Actions run 1](https://github.com/Madhuarvind/Sweety-Glucose-Tracker/actions/runs/52467735014), commit 7b1659907f4a835f46ac5c4d197ab94ee293be31: completed successfully.

- Dependency install: passed.
- Node test runner: 10 passed, 0 failed, 0 skipped.
- Six PostgreSQL integration test groups and four pure date/validation test groups.
- Production Vite build: passed.
- Generated lockfile: uploaded to the run's artifacts (this is from the pre-browser-test commit).

[GitHub Actions run 2](https://github.com/Madhuarvind/Sweety-Glucose-Tracker/actions/runs/52467967560), commit 7fee0e8b46b0e0c220c4627faecc3250f28d7bd5: dependency install, backend tests, React build and isolated browser database setup/seed passed at the time of writing. Browser verification and screenshot artifact completion must be checked on the run page.

## Candidate checklist before submission

- Pull the latest main branch and configure the local .env without committing secrets.
- Start the database, run schema setup and demo seed, run both servers, and sign in.
- Personally exercise registration, login, CRUD, all five validation rules, and the three reports. Verify a second account cannot see the first account's records.
- Run npm test against a separate test database; run npm run build.
- Verify the latest browser test results. Download actual screenshots from the successful workflow or capture a personal recording.
- Generate and commit the current package-lock.json using npm install, or use the artifact from the matching commit.
- Docker bonus: test docker compose --profile app up --build before claiming that the Docker path is verified.
- Review all code and notes, and submit the public repository URL and screenshots/recording in the original hiring email thread.

## Walkthrough topics

Explain why PostgreSQL was used, why unique(user_id, reading_date, time_slot) is a stronger guarantee than a count alone, how JWT identity is applied to queries, why date-only values avoid timezone drift, and how the report ranges and averages are calculated. Discuss the tradeoffs in Notes and the difference between passing automated tests and manual acceptance.
