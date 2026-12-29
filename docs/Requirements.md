# Requirements and acceptance criteria

| ID | Requirement | Acceptance |
|---|---|---|
| R01 | Register name/email/password | Valid input registers; normalized email unique; bcrypt hash stored |
| R02 | Login | Correct credentials return authenticated session; incorrect rejected |
| R03 | Private data | Every list, mutation and report filters by authenticated user |
| R04 | CRUD readings | Create, list, edit, delete; each has date, slot and glucose value |
| R05 | Required value | Empty value rejected with friendly error |
| R06 | Range and integer | Only integers 40–600 inclusive |
| R07 | Unique slot/date | Duplicate blocked by API and database |
| R08 | At most four | Four allowed slots; fifth rejected with friendly error |
| R09 | No future dates | Reject dates later than today |
| R10 | Daily report | Selected date only; readings with slots, high/low/average/count |
| R11 | Month-to-date | First of selected month through selected date inclusive |
| R12 | Monthly | Entire month before selected date's month |
| R13 | Empty reports | Friendly empty message; null statistics instead of misleading zero |
| R14 | Tests | Validate authentication, isolation, CRUD, dates, boundaries, report math |
| R15 | Submission | Public repo, regular commits, README, env example, seed, actual screenshot/recording, assumptions |

All slots: Morning (fasting), After breakfast, After lunch, After dinner. Dates use YYYY-MM-DD and the configured app calendar timezone (default Asia/Kolkata). Reports use the same calendar dates without converting a reading to a timestamp. Average displays one decimal; count is integer.

## Optional
Pagination, chart, Docker database service. No bonus blocks required work.
