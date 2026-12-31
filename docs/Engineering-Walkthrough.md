# Engineering walkthrough

Use this guide to understand the code and prepare to explain the implementation in your own words. AI-assisted changes should be disclosed accurately if asked; do not claim independent authorship of work you have not done.

## System overview

React displays the journal and reports. Express authenticates each protected request and validates input. PostgreSQL stores users and readings. The API returns only data belonging to the authenticated user. The frontend uses one active-view data request; obsolete requests are cancelled.

## Topics to understand

| Topic | Explanation | Code |
|---|---|---|
| Password handling | bcrypt hashes the password; login compares the hash; the hash is never sent to the browser. | server/routes/auth.js |
| Authentication | A signed, expiring JWT identifies the user; protected requests verify it and derive the owner ID server-side. | server/middleware/auth.js |
| Ownership | All protected reading/report queries scope access by the authenticated user's ID; another user's reading is treated as not found. | server/routes/readings.js, server/routes/reports.js |
| Four reading slots | An allowed-slot CHECK and a unique user/date/slot constraint make a fifth valid reading impossible, including concurrent requests. | server/database/schema.sql |
| Input validation | Required, whole-number range, valid slot/date, duplicate and daily-limit checks return clear errors. | server/lib/readings.js, server/routes/readings.js |
| Reporting | Daily and month-to-date use the selected date; monthly means the whole preceding calendar month. | server/lib/dates.js |
| Consistent report data | One bounded SQL statement reads the selected period and previous month; summaries and chart rows share that snapshot. | server/routes/reports.js, server/lib/reports.js |
| Empty states | No records means count zero and null statistics; the UI shows a friendly message. | server/lib/reports.js, client/src/components/Report.jsx |
| Frontend requests | Dashboard and Reports share a report response; Readings uses its own paginated API; stale requests are ignored. | client/src/hooks/useJournalData.js |
| Bonus chart and CSV | Both use authenticated, period-bounded readings; no missing measurements are estimated. | client/src/components/TrendChart.jsx, client/src/components/ReportExport.jsx |
| Deployment | Docker Compose starts PostgreSQL and the built app; npm ci and the lockfile pin dependencies. | Dockerfile, docker-compose.yml |

## Example to explain

Selected date: 15 October 2026. Daily report covers 15 October; MTD covers 1–15 October; monthly covers 1–30 September. If the selected day has readings 100, 111 and 112, count is 3, lowest 100, highest 112 and average 107.7 mg/dl. The daily report also lists their time slots.

## Testing story

The first browser run timed out because the reading-history selector's expected accessible label did not match. The dropdown label was explicitly associated with its control, the test selector was corrected, and subsequent CI passed. This is a real failure/fix in [Verification](Verification.md), not a claim about a hypothetical bug.

Final result: 14 backend tests, 3 client helper tests, 3 browser scenarios, locked install, production build and Docker smoke test passed. Tests cover behavior, not every code line. The query count dropped from six to one; latency and load improvements have not been benchmarked.

## Tradeoffs

The assignment values working, readable code over complexity. Pagination, charts and Docker were selected as listed bonuses. CSV and calendar navigation are extra conveniences. Redis, BullMQ, doctor roles and React Testing Library were not implemented. The app uses an expiring JWT in sessionStorage and local demo credentials; secure cookie sessions, CSRF safeguards, rate limiting, revocation, migrations, monitoring and independent security/accessibility testing would need consideration for production.

## Suggested personal demo

Follow [Demo checklist](Demo-Checklist.md) and verify each step yourself. Keep the explanation concise, specific and honest.
