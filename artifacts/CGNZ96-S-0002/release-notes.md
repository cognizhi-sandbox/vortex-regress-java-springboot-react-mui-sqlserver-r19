---
artifact: release-notes
spec: 1
status: complete
author_role: planning
sprint: CGNZ96-S-0002
capability brief: CGNZ96-I-0002
branch: vortex/sprint/cgnz96-s-0002-d25c2129
upstream: [artifacts/CGNZ96-S-0002/qa-test-report.md]
---

# Release notes — CGNZ96-S-0002

## Added

- Readers and Admins can record a time entry from the new **Record a time entry** page: Date, Hours and an optional Note, then Save (CGNZ96-T-0006).
- The form checks Hours (more than 0, at most 24) and Date (not in the future) before sending, and shows the error under the field (CGNZ96-T-0006).
- The server applies the same rules plus the 500-character note limit, so no invalid entry is stored (CGNZ96-T-0006).
- Several entries per date are allowed; each is capped at 24 hours (CGNZ96-T-0006).
- Notes are tidied: end spaces removed, runs of spaces become one (CGNZ96-T-0006).
- The form confirms a save and clears for the next entry (CGNZ96-T-0006).
- The Notification service is told of every save; if it is down, the entry is still saved and you still see success (CGNZ96-T-0006).
- Entries are kept and cannot be deleted (CGNZ96-T-0006).
- Operators get health, an `entries.saved` counter and one log line per save (CGNZ96-T-0006).

## Changed

- `/actuator/prometheus` is readable without a token; other actuator paths still need one (CGNZ96-T-0006).

## Upgrade notes

- New database table `time_entry` and trigger `time_entry_note_tidy` (`backend/src/main/resources/db/schema.sql`, `db/objects.sql`).
- Optional setting for the Notification service address: `VORTEX_INTERFACE_URL_NOTIFICATION_V1`.

## Not included

Listing, sorting, charting and locking entries (Review entries, a later capability). Viewing a saved entry in the product is not yet possible.

## Verification

All checks passed; see `qa-test-report.md`.

## Compliance / Control Evidence

| Control | Evidence |
| --- | --- |
| Change communicated to users | this file |
| Verified before release | `qa-test-report.md` |
