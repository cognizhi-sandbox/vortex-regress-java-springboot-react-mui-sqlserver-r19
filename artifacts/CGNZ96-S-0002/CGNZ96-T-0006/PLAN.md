# PLAN — CGNZ96-T-0006 Record a time entry

Change: `cgnz96-i-0002-record-a-time-entry`. Read its `design.md` FIRST; this plan cites it and does not repeat it. Acceptance criteria are AC-1..AC-22 in ticket order, one per scenario.

## Objective
A signed-in Reader or Admin records a time entry (Date, Hours, Note) at `/record-time-entry`. Backend (`backend/`) first, then frontend (`frontend/`); one agent, one session, tasks.md order.

## Codebase findings (Stage 0)
- `backend/` has only the sample `user` package, `SecurityConfig` (resource server; `/api/**` authenticated; roles from the `roles` claim as `ROLE_<role>`), `TraceIdFilter` (trace id from `traceparent`, MDC `trace.id`, header `X-Trace-Id`), `ExampleServiceClient` (RestClient pattern, address from `VORTEX_INTERFACE_URL_<KEY>`), ECS JSON logging and Prometheus already on. `db/objects.sql` holds a sample trigger (`app_user_email_lower`) to copy. No problem-details handler, no `@ControllerAdvice`, no `spring-boot-starter-validation` usage yet.
- `frontend/` has `App.tsx` with routes `/`, `/account` and a not-found; `AppShell.tsx` nav already links `/record-time-entry` and `/review-entries`, so the route is the only shell change. `RequireSignIn`, `apiFetch()` and the Frame components exist.
- CI (`.github/workflows/ci.yml`) already runs on `vortex/**` pushes and PRs, so no CI phase is needed.
- Locked acceptance suite exists under `tests/acceptance/record-time-entry/` and `tests/acceptance/contract/notification.v1/`; never edit it.

## Steps
1. Data model (design.md §Data): `entry/TimeEntry` entity (`time_entry`: id, user = token subject, entry_date, hours decimal(4,2), note nvarchar(500) nullable, created_at), `TimeEntryRepository`; run `regenerate-schema` and commit `db/schema.sql`. Add the note-tidying trigger to `db/objects.sql` (trim + collapse spaces, `AFTER INSERT, UPDATE`, qualified with `{schema}`, statements separated by `GO`). A JUnit `@SpringBootTest` (throwaway profile) proves AC-19, AC-20 and that two 24-hour entries on one date are stored (AC-10).
2. Save endpoint (design.md §Components, §Data): request record with Bean Validation (hours >0 and <=24, `@PastOrPresent` date, note <=500), `@PreAuthorize("hasAnyRole('Admin','Reader')")`, controller answers a record, 201 with the stored entry. Add `spring-boot-starter-validation` only if not already in the record (declare it in `stack.versions.yaml`). Turn on problem details, add one `@RestControllerAdvice` (RFC 9457, no stack trace) and the 8 KB body-limit filter (413). `@WebMvcTest` per role: `ReaderSignInTest`, `AdminSignInTest`, plus 401 without a token and 403-free refusal for others.
3. Notification (design.md §Interfaces, §Performance): `integration/NotificationClient` for notification.v1 `POST /v1/notifications`, address `VORTEX_INTERFACE_URL_NOTIFICATION_V1`, 2 s connect/read timeouts, no retry, called after commit and off the request thread; failure caught and logged once. Add the address to `application-acceptance.properties` (stand-in on 9183). WireMock test: one POST on save (AC-21); 500 and timeout still give a success response and a logged failure (AC-22).
4. Observability (design.md §Observability): `Counter` with a name containing `entries_saved` (acceptance reads `*entr*_total` matching saved/created/recorded) incremented per save; exactly one INFO log line per save containing "entry saved", with entry id and user id only, no note text. Existing Actuator health stays UP (AC-6).
5. Frontend (mockups below): `/record-time-entry` page in `RequireSignIn`; React Hook Form + Zod with the same rules (hours >0 <=24, date not future, note <=500); labels Date, Hours, Note, button Save; mutation through `apiFetch()` POST `/api/entries`; success confirmation then form clears; field errors under the field, nothing sent when invalid. Vitest for the schema and page; one Playwright spec in `e2e/record-time-entry.spec.ts`.
6. Run the full verification gate before finishing; commit generated `schema.sql`.

## Design reference
Exported to `artifacts/CGNZ96-S-0002/design/` (MANIFEST.md). Route for all: `/record-time-entry`, inside the shell.
- `mockup-record-time-entry-empty-form.html` — empty form, 1440; `...-empty-form-mobile.html` — 390.
- `mockup-record-time-entry-validation-errors.html` — field errors shown, 1440; `...-validation-errors-mobi.html` — 390.
- `mockup-record-time-entry-saved-confirmation.html` — saved confirmation then cleared form, 1440; `...-saved-confirmation-mob.html` — 390.
Render the route beside each mockup to check layout, spacing, hierarchy and states. Colours come from the theme, never literals.

## Fixed interface contracts
- Provided: `POST /api/entries` body `{date: "YYYY-MM-DD", hours: number, note?: string}`; 201 body `{id, date, hours, note, createdAt}`; 400 RFC 9457 problem details; 401 no token; 413 over 8192 bytes. Reader and Admin allowed.
- Consumed: notification.v1 `POST /v1/notifications` only.
- I-0003 will add `GET /api/entries` to the same controller package; keep `TimeEntry` field names (`entryDate`, `hours`, `note`, `createdAt`, `userId`) stable.

## Spec discrepancies
- D1: the locked acceptance cases read stored entries back through `GET /api/entries`, which `cgnz96-i-0003-review-entries` builds. Fourteen cases (C-0025, 26, 31, 32, 33, 34, 35, 36, 37, 40, 41, 42, 43, 46) cannot pass in this sprint and were deferred to CGNZ96-I-0003; their behaviour is still proved here by JUnit and Vitest. Do not add a list endpoint.
- D2: design.md names an `X-Request-Id` header and a `requestId` problem-details property, but the code already has `TraceIdFilter` (`traceparent`, `X-Trace-Id`, MDC `trace.id`). Reuse `TraceIdFilter` and put its id in the problem details as `traceId`; do not add a second filter. Flag the naming gap in the work log.
- D3: design.md says a trigger is `INSTEAD OF`/`AFTER`; use `AFTER INSERT, UPDATE` as the sample trigger does (an `INSTEAD OF` trigger would hide the generated id from Hibernate).

## File/module ownership
As in the ticket description. No other ticket runs in parallel in this sprint.

## Definition of Done
AC-1 to AC-22 met; the project's full verification gate (`verify-full`) is green; `db/schema.sql` regenerated and committed; no change under `tests/acceptance/`; no new dependency outside the stack record.
