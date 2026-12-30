# Verification evidence

## Day 1 — 29 December 2026

- [Run 1](https://github.com/Madhuarvind/Sweety-Glucose-Tracker/actions/runs/52467735014): dependency installation, 10 backend tests (6 integration + 4 unit) and production Vite build passed.
- [Run 2](https://github.com/Madhuarvind/Sweety-Glucose-Tracker/actions/runs/52467967560): backend tests, build and demo database setup passed. Browser walkthrough failed at reading-history filter selection (Playwright could not find the expected exact accessible label). Screenshot upload was skipped. The failure is retained in the CI history.

## Day 2 — 30 December 2026

[Fix commit b9b9f1f](https://github.com/Madhuarvind/Sweety-Glucose-Tracker/commit/b9b9f1fc7fc7e52ca941b55a1bd618b7c34a7fff) explicitly associates the reading-history and time-slot labels with their dropdowns; the browser test uses the filter's accessible name. It also adds checks for the fifth reading, future dates, session reload, and mobile overflow.

[Run 3](https://github.com/Madhuarvind/Sweety-Glucose-Tracker/actions/runs/52782759527) completed successfully:
- Backend: 10 passed, 0 failed, 0 skipped.
- Vite production build: passed.
- PostgreSQL schema and synthetic seed: passed.
- Chromium end-to-end browser walkthrough: 1 passed (3.8s reported by Playwright).
- Seven screenshots from the actual running application: uploaded, downloaded and visually reviewed.
- Dependency lockfile generated and uploaded; version 3, 250 package entries, matches workspace manifests. At that time it had not yet been committed; see the final review below.

### Evidence

- [Actual screenshots ZIP](https://github.com/Madhuarvind/Sweety-Glucose-Tracker/actions/runs/52782759527/artifacts/18254194185) (7 PNGs)
- [Generated dependency lockfile ZIP](https://github.com/Madhuarvind/Sweety-Glucose-Tracker/actions/runs/52782759527/artifacts/18253958534)

The screenshots show login, dashboard, validation error, reading history, reports, signup and a 390px-wide mobile dashboard. These are synthetic data, not actual patient records. The workflow artifacts expire on 30 March 2027; save them locally for the assignment.

### Before submission

1. Pull main. The lockfile is now committed; use npm ci for reproducible installs.
2. Personally run the app and understand the code. Test register/login, CRUD, all five validation rules and the three reporting periods. Confirm a separate account cannot access another user's readings.
3. Docker Compose all-in-one passed the enhanced and final CI smoke tests; reproduce locally if desired.
4. Save actual screenshots or record a 2–3 minute walkthrough. Review README and notes.
5. Reply to the original assignment email by 1 January 2027 with the repository link and screenshots or recording.

## Interview walkthrough topics

Explain the PostgreSQL choice, allowed-slot CHECK + unique constraint, user-scoped parameterized queries, JWT and bcrypt, date-only range calculations, average rounding, and the difference between backend integration and browser verification. Explain the browser failure and accessible-label fix using the two CI runs. Describe production security limitations honestly.

## Enhanced build — 30 December 2026

[Run 6](https://github.com/Madhuarvind/Sweety-Glucose-Tracker/actions/runs/52787761456) verified commit c967b37429d606dd8be269a2cd183339ba2917fd. Observed completed success steps: backend tests 11/11, client helper tests 3/3, production build, isolated database setup and seed, Chromium browser scenarios 2/2 (5.3 seconds), screenshot upload (9 PNGs), generated lockfile upload, and Docker Compose smoke test. The Docker smoke test started the built app and PostgreSQL on alternate local ports and verified the served frontend, demo login, database seed, and authenticated report response. This does not imply a public deployment.

[Enhanced screenshot ZIP](https://github.com/Madhuarvind/Sweety-Glucose-Tracker/actions/runs/52787761456/artifacts/18255378968) · [Generated lockfile ZIP](https://github.com/Madhuarvind/Sweety-Glucose-Tracker/actions/runs/52787761456/artifacts/18256920525). The new browser scenario checks calendar navigation, trend period toggling, the recorded-day inspector, exact-values table, CSV download contents and disabled export for empty dates. The backend verifies chronological monthly series, selected-date exclusion and per-user ownership. Earlier CI evidence remains preserved. The candidate's own local review and final submission are still pending.

## Final optimization — 30 December 2026

[Run 8](https://github.com/Madhuarvind/Sweety-Glucose-Tracker/actions/runs/52790114750) completed successfully for e0b38200a56b6e5cc62b28cfba317c2df8dc608a. The logs show 14 backend tests and 3 client helper tests, all passed with zero failures or skips, and 3 Chromium scenarios passed. Locked npm installation, Vite build, PostgreSQL schema/seed, nine screenshots and multi-stage Docker Compose smoke test all passed. The Docker smoke verified served frontend, login, database, seed and reports.

Report generation now uses one bounded SQL statement instead of six, preserving a consistent statement snapshot. Frontend navigation requests only active-view data. The npm lockfile is committed and CI/Docker use npm ci. Regression tests cover these behaviors and strict pagination/privacy headers. No measured latency improvement is claimed.

[Final screenshots](https://github.com/Madhuarvind/Sweety-Glucose-Tracker/actions/runs/52790114750/artifacts/18257895327) · [Acceptance matrix and proposed self-evaluation](Evaluation.md). The dashboard screenshot was visually inspected from this run. Personal walkthrough and actual submission remain pending.
