# API reference

All endpoints are under /api. Protected routes require Authorization: Bearer TOKEN. Errors use { "message": "..." }. Date strings are YYYY-MM-DD.

| Method | Path | Body/query | Result |
|---|---|---|---|
| GET | /meta | - | app timezone and today |
| POST | /auth/register | name, email, password | 201 token and user |
| POST | /auth/login | email, password | 200 token and user |
| GET | /readings | optional date, page, limit | list, total, page, limit |
| GET | /readings/:id | - | own reading or 404 |
| POST | /readings | date, slot, value | 201 reading |
| PUT | /readings/:id | date, slot, value | updated reading |
| DELETE | /readings/:id | - | 204 |
| GET | /reports | date (default today) | daily, monthToDate, monthly |

Slot values: morning, breakfast, lunch, dinner. Glucose values are whole mg/dl. Each report contains start, end, highest, lowest, average, count; daily also contains readings. Empty report statistics are null and count is zero.

400 = invalid input; 401 = unauthenticated/invalid credentials; 404 = missing or not owned; 409 = duplicate email/slot or daily limit. Parameterized queries and database constraints enforce ownership and four-slot uniqueness.

The report response now includes `periodReadings.monthToDate` and `periodReadings.monthly`: ordered arrays of `{ date, slot, value }` limited to the authenticated user's exact period (at most 124 readings per month). Missing days are not fabricated. The original statistics remain unchanged.
