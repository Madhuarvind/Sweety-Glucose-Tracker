# Sweety project plan

## Goal
Deliver a small, working personal blood glucose tracker that meets every required acceptance criterion in the Kenpath assignment. Deadline: Friday, 1 January 2027. Target finish: 31 December.

## Timeline (14 hours of candidate work)
| Date | Time | Milestone |
|---|---:|---|
| 29 Dec | 5 h | Scope, schema, authentication, CRUD, report APIs and integration tests |
| 30 Dec | 5 h | React screens, API integration, responsive design, manual scenarios |
| 31 Dec | 4 h | Test failures/fixes, optional bonuses, seed, README, recording and review |
| 1 Jan | Buffer | Submit repository and actual screenshots or recording by email |

Commit real completed work as it happens on each development day. Do not backdate commits or manufacture activity. Review all AI-assisted code and verify behavior personally.

## Scope priorities
P0: Authentication and isolation, four slots, five validations, CRUD, three reports, empty states, meaningful tests, demo seed and setup docs.
P1: Pagination and Docker database setup; a trend chart if time permits.
Out of scope: Doctor roles, Redis, BullMQ, medical advice and real patient data.

## Architecture
React/Vite → Express JSON API → PostgreSQL. Signed, expiring JWT bearer tokens; bcrypt password hashes; parameterized SQL. Unique user/date/slot constraint plus allowed-slot CHECK prevents more than four readings even under concurrent requests. No extra tables needed.

## Definition of done
Code committed, validation visible in UI, tests executed and reviewed, fresh setup reproduced, no secrets committed, actual working screenshots/recording captured, README updated. Implemented does not mean verified.
