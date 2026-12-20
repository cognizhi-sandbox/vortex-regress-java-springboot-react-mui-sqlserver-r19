---
artifact: release-notes
spec: 1
status: complete
author_role: planning
sprint: CGNZ96-S-0003
capability brief: CGNZ96-I-0003
branch: vortex/sprint/cgnz96-s-0003-461d5f52
upstream: [artifacts/CGNZ96-S-0003/qa-test-report.md]
---

# Release notes — CGNZ96-S-0003

## Added

- Review entries page, reached from the navigation rail and the landing page card: your own entries, newest first, sortable by Date, Hours and Note (CGNZ96-T-0015).
- A chart of total hours per day with public holidays for your country marked; if the holiday service is down, the chart still shows without marks (CGNZ96-T-0015).
- Entries in a locked week are labelled Locked (CGNZ96-T-0015).
- Admins: an Everyone's entries switch showing all users' entries and totals (CGNZ96-T-0015).
- Admins: Lock a week, with a confirmation, because it cannot be undone. Nobody, Admins included, can add or change an entry in a locked week (CGNZ96-T-0015).

## Upgrade notes

- The database gains tables `locked_week` and `audit_log`, views `daily_totals` and `daily_totals_all`, procedure `lock_week`, an index on `time_entry`, and triggers (see `db/schema.sql`, `db/objects.sql`).
- New setting `app.default-country`, used when the sign-in token has no `country` claim.

## Not included

- Unlocking a week (deliberately not offered).

## Verification

Integration QA passed all 19 scenarios; see `artifacts/CGNZ96-S-0003/qa-test-report.md`.

## Compliance / Control Evidence

QA verdicts per scenario in `qa-test-report.md`; Reader refusals (403) verified by the Reader sign-in tests.
