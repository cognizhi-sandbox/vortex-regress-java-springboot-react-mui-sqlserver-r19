# PLAN — CGNZ96-T-0015 Review entries

Change: `cgnz96-i-0003-review-entries`. Read its `design.md` FIRST; this plan cites it. Acceptance criteria are AC-1..AC-19 in ticket order, one per scenario.

## Objective
Deliver the whole change in one run, in the order of `tasks.md` (1.1 to 4.1): database objects, backend endpoints and Holidays client, the Review page, and the tests. Backend and frontend are done in the same ticket because the capability is one change; do the backend first, then the page.

## Codebase findings
- `backend/.../entry/` has `TimeEntry`, `TimeEntryRepository`, `TimeEntryService.save`, `TimeEntryController` (POST only), `ProblemDetailsAdvice`, `EntryView`. Copy their style for new controllers and problem-details mapping.
- `db/objects.sql` already holds the `time_entry_note_tidy` trigger; add objects after it, qualified with `{schema}`, statements separated by `GO`. Run the `regenerate-schema` extra and commit `db/schema.sql`.
- `integration/NotificationClient` is the pattern for `HolidaysClient` (setting `VORTEX_INTERFACE_URL_HOLIDAYS_V3` first). Unlike it, Holidays retries (GET, design §Rules API-106).
- Frontend: `AppShell` already links `/review-entries`; `App.tsx` has no route yet and `LandingPage` has no Review card link to check. Pages use `RequireSignIn`, `apiFetch`, `EmptyFrame`, `ErrorFrame`, `LoadingFrame`; mirror `RecordTimeEntryPage`.
- Locked acceptance tests in `tests/acceptance/review-entries/` fix the wire shape (do not edit them): list `GET /api/entries?page&size&sort&scope`, totals `GET /api/entries/daily-totals?from&to&scope`, `POST /api/weeks/{monday}/lock`; the holidays names appear in the daily-totals response text.

## Steps
1. Data (design §Data): `LockedWeek` entity; `daily_totals` view (per user) and an all-users view; `lock_week` procedure (Monday check, error if already locked); trigger on `time_entry` refusing insert/update in a locked week; `audit_log` table with triggers on `time_entry` (insert/update/delete) and `locked_week` and the `SESSION_CONTEXT` user, refusing a change with no user. Add index `time_entry(user_id, entry_date, id)`.
2. Backend (design §Components): list endpoint (allowlisted sort, tiebreak on id, size max 100, `scope=everyone` Admin only, 403 problem details); `locked` flag on `EntryView` via `LockedWeekService`; save path maps the refusal to problem details; daily-totals endpoint (92-day span, ordered, paged, same scope rule) whose response also carries `holidays: [{date,name}]` and `holidaysAvailable`; lock endpoint calling the procedure with bound parameters, Admin only; `HolidaysClient` with 5 s timeout, 3 attempts, backoff and jitter; country from claim `country`, default `app.default-country`.
3. Frontend (design §Components, mockups in `design/`): `/review-entries` page with MUI X Data Grid (server paging and sorting, Locked label), MUI X Charts bar chart with holiday marks, Alert "Holiday marks are unavailable" (`role="status"`) when unavailable, Admin-only "Everyone's entries" switch and Lock week dialog (red confirm), shared empty and error frames, link from the landing page card. Zod schemas and TanStack Query through `apiFetch`.
4. Tests: `AdminSignInTest`/`ReaderSignInTest` additions (403 cases), controller slices, `LockedWeekServiceTest` (repository mocked), repository tests on the throwaway database for the view, procedure and triggers, WireMock `HolidaysClientTest` (retries, 503, timeout), Vitest for the page and schemas, Playwright `e2e/review-entries.spec.ts`. Keep the words "sign in" out of non-role test names.

## Design reference
Mockups are in `artifacts/CGNZ96-S-0003/design/` (see `MANIFEST.md`); every screen is route `/review-entries` (inside the shell), states as listed there; render the route beside the mockup at 1440 and 390 to check.

## Spec discrepancies
- D1: `design.md` lists no endpoint that carries holidays. The acceptance tests read holiday names from the daily-totals response, so the daily-totals response carries them (decision above, not a spec edit).
- D2: `design.md` §Rules requires `audit_log` and triggers (ACC-003/SEC-112) but `tasks.md` has no line for it. It is done under task 1.3 here.
- D3: the Review page's locked-week confirm dialog and "Lock week" control appear in mockups, but the spec covers them only as the lock endpoint. Build them per mockup.
- D4: the stack guidance prefers one ticket per service; this change is one FEATURE by instruction, so backend lands before the page in the same run.

## File ownership
backend `entry/**`, `integration/HolidaysClient.java`, `config/**` (claim, security), `application.properties`, `db/schema.sql`, `db/objects.sql`, `backend/src/test/**`; frontend `pages/ReviewEntriesPage*`, `lib/review*`, `App.tsx`, `LandingPage.tsx`, `theme.ts`; `e2e/review-entries.spec.ts`. Not `tests/acceptance/**`, not `openspec/**`, not root docs.

## Fixed interface contracts
`GET /api/entries` → page of `{id, userId, entryDate, hours, note, createdAt, locked}`; `GET /api/entries/daily-totals` → page of `{date, userId?, totalHours}` plus `holidays`, `holidaysAvailable`; `POST /api/weeks/{weekStart}/lock` → 201, 400 not a Monday, 409 already locked, 403 Reader. Errors are RFC 9457 problem details.

## Definition of Done
AC-1..AC-19 met; app builds, unit suite and E2E green; `schema.sql` regenerated and committed; holidays.v3 (`GET /api/v3/PublicHolidays/{year}/{countryCode}`) used only through `HolidaysClient`.
