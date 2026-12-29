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
