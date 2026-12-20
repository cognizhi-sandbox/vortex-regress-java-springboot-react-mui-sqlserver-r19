---
ticket: CGNZ96-T-0015
---
# TDD result

Platform-recorded runs (this ticket has linked test cases).

## Test cases
CGNZ96-C-0004 to C-0026, C-0031 to C-0037, C-0040 to C-0043, C-0046 (see ticket). Backend tests: `LockedWeekServiceTest`, `EntryQueryServiceTest`, `DailyTotalsServiceTest`, `HolidaysClientTest`, `ReviewDatabaseTest` (throwaway SQL Server: view, procedure, triggers, audit), `AdminSignInTest`, `ReaderSignInTest`, `TimeEntryControllerTest`, `TimeEntryServiceTest`. Frontend: `ReviewEntriesPage.test.tsx`, `review.test.ts`, `RecordTimeEntryPage.roles.test.tsx`. E2E: `e2e/review-entries.spec.ts`.

## Red run
Run `54810f5c-7242-4b5f-ba5a-adf7bdf158e9` at 2f40b75: valid. Review cases failed on the sentinel stubs (C-0006 to C-0020, C-0022 to C-0024, C-0034); C-0004, C-0005, C-0021, C-0025, C-0026, C-0031 to C-0033, C-0035 to C-0037, C-0040 to C-0043, C-0046 already passed.

## Green run
Run `89fedced-cf61-4c81-9daa-d7b70a70f47d` recorded valid green; all linked cases passed in the project's tests. The locked acceptance run then failed some tests; fixes (entryDate alias, 403 before 400, 401 retry, early auth config read, /v3 proxy) were committed and a later green run is recorded after them.

## Notes
Disputed locked tests (wrong, not changed): C-0018 (second sign-in as Admin on a page still signed in as the Reader), C-0004 and C-0005 (`shell-frames.spec.ts` mocks auth-config with `[]`/500 so the app never renders).
