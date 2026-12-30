# Acceptance tests

- Register, duplicate email, invalid login; check stored hash is not password.
- Unauthorized list, create, report and update/delete; second user cannot read or mutate first user's records.
- Missing, decimal, string junk, 39, 601 rejected; 40 and 600 accepted.
- Invalid date, future date, invalid slot rejected.
- Four unique slots succeed; fifth and duplicate slot rejected. Concurrent requests cannot create duplicates.
- Edit own reading, unchanged slot, occupied slot, delete own; non-existent ID returns 404.
- Daily list and statistics; average rounded to one decimal; empty state.
- Month-to-date excludes later dates; monthly previous month handles January, leap February, and year boundaries.
- Pagination when enabled; no cross-user counts.
- Browser: sign up, login, add/edit/delete, change date, read reports, logout and reload. Verify errors render, narrow layout works.

## Final regression coverage

- Report statistics, rows and chart series derive from the same bounded snapshot; correct rounding and empty ranges.
- Reject ambiguous pagination query values and confirm no-store and privacy headers.
- Chart period selection and exact day values; CSV download contents and disabled empty export.
- Active-view-only data fetching; reuse report response between Dashboard and Reports.
- Locked installation, production build and Docker Compose login/seed/report smoke check.
