# Final submission checklist — 31 December 2026

Deadline: Friday, 1 January 2027. Reply to the original Kenpath assignment email with the public repository link and actual screenshots or a 2–3 minute recording.

## Submission requirements

| Requested item | Location | Review result |
|---|---|---|
| Public GitHub repository and regular commits | https://github.com/Madhuarvind/Sweety-Glucose-Tracker | Public; milestone history verified across development days |
| Installation, database setup, server/client and tests | [README](../README.md) | Documented; locked installation/build verified in CI |
| Environment template with no real secrets | [.env.example](../.env.example) | Present; development placeholders only |
| Demo user and sample readings | [seed script](../server/database/seed.js) | Executed successfully in CI |
| Screenshots or short recording | [Nine real screenshots ZIP](https://github.com/Madhuarvind/Sweety-Glucose-Tracker/actions/runs/52790114750/artifacts/18257895327) | Downloaded; archive integrity and all nine entries verified |
| Assumptions and future improvements | [README Notes](../README.md#notes-and-assumptions) | Present |
| Working required features and meaningful tests | [Evaluation](Evaluation.md), [CI](https://github.com/Madhuarvind/Sweety-Glucose-Tracker/actions/runs/52790114750) | 13 functional criteria mapped; 20 automated tests passed |

No source-code changes since the successful run: the subsequent changes are documentation-only. This is an assignment-sized application, not a production clinical system.

## Candidate's final review (before sending)

- [ ] Pull main; run npm ci and configure local .env with a generated JWT secret.
- [ ] Start PostgreSQL, run npm run db:setup and npm run db:seed, then run both servers per README.
- [ ] Sign in with the synthetic demo user; personally exercise CRUD, validation, all reports, and isolation with a second user.
- [ ] Understand the report query, schema constraint, auth flow and limitations; use [Engineering walkthrough](Engineering-Walkthrough.md).
- [ ] Download the screenshot ZIP and attach it to the original email reply (or attach a personally recorded demo).
- [ ] Send the repository URL and evidence, and verify the sent message.

Do not mark personal review or email submission complete without confirmation. No external assessment score or public deployment is claimed.
