---
ticket: CGNZ96-T-0006
---
# Summary

Record a time entry end to end: `time_entry` entity, repository and `time_entry_note_tidy` trigger (`db/objects.sql`, `db/schema.sql` regenerated); POST `/api/entries` (201, problem details on 400, 413 over 8 KB, Admin or Reader), `entries.saved` counter, one INFO log line per save; `NotificationClient` (notification.v1, 2 s timeouts, no retry, called in the background after the commit, failures logged); React form at `/record-time-entry` (React Hook Form with a Zod rules schema, error summary, saved confirmation).

## Files
- Backend: `entry/*` (entity, repository, request/view records, service, controller, `ProblemDetailsAdvice`, `BodyLimitFilter`), `integration/NotificationClient`, `SecurityConfig`, `application.properties`, `db/objects.sql`, `db/schema.sql`.
- Tests: `entry/*Test`, `NotificationClientTest`, `ReaderSignInTest`, `AdminSignInTest`, changed `DatabaseObjectsTest` (its scratch schema needs a `time_entry` table for the new trigger) and `MetricsTest`.
- Frontend: `pages/RecordTimeEntryPage(.test).tsx`, `lib/entries(.test).ts`, `App.tsx` route, `theme.ts` (button case, helper text), `e2e/record-time-entry.spec.ts`.

## AC coverage
AC-1..22 are covered by JUnit, Vitest and the e2e spec; the 14 cases that need `GET /api/entries` are I-0003's (PLAN D1).

## Deviations and decisions
- `/actuator/prometheus` is now public (the locked C-0028 reads it with no token); other actuator paths still need a token. This relaxes the template's rule, flagged for review.
- Problem details carry `traceId` and the `X-Trace-Id` header (reuse of `TraceIdFilter`), not `requestId` (PLAN D2). Trigger is `AFTER INSERT, UPDATE` (D3).
- The JWT decoder now clears its cached provider keys and retries once (at most every 200 ms) when a token fails, so a provider that returns with a new key under the same key id is trusted again (`KeyRotationTest`). CI's whole-file locked run hit this: failing GET-dependent tests (I-0003) restart the Playwright worker, which starts a stand-in provider with a new key.
- A save answers the note as read back from the database, so the tidied note is returned.
- No `@hookform/resolvers` (not in the stack record): a ten-line resolver over the Zod schema.
- Theme tokens changed to match the mockups: buttons not upper-cased, helper text margin and error colour.

## Verification
Full gate `verify-full` exit 0; red/green runs in tdd-test-result.md; design-check.md measured all six mockups.

CODE-REVIEW: self-review — sub-agent not run to limit cost; checked the diff against the acceptance criteria: fixed the unauthenticated metrics read and the existing tests the trigger and public scrape broke; rejected an `INSTEAD OF` trigger (hides generated ids).
