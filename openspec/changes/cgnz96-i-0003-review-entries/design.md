## Components

- Backend (`backend/`): the `entry` package gets these endpoints. Every one requires sign-in and is checked on the server, and a refusal is a 403 problem details response.
  - `GET /api/entries`: paged with `page` and `size` (default 20, maximum 100; a larger value is a 400 problem details response). It returns only the caller's rows. `scope=everyone` needs `hasRole('Admin')`, otherwise 403 as problem details. `sort` is accepted only from a fixed allowlist of properties (`entryDate`, `hours`, `createdAt`) and directions (`asc`, `desc`), and anything else is rejected with a 400 problem details response; the value is never used as query text. The default is `entryDate,desc`. A final tiebreaker on the unique entry id is appended to every sort, so the order is total and stable across pages.
  - `GET /api/entries/daily-totals`: reads the view. It requires a `from` and a `to` date, and the span is at most 92 days (longer is a 400 problem details response). It is paged with `page` and `size` (default 50, maximum 100). The order is fixed: date ascending, then user id. It returns only the caller's rows. The all-users variant (`scope=everyone`) requires `hasRole('Admin')` and answers 403 as problem details otherwise.
  - `POST /api/weeks/{weekStart}/lock` (Admin only, `hasRole('Admin')`) calls the stored procedure through a repository/`JdbcTemplate` call with bound parameters.
  - Index design: an index on `time_entry (user_id, entry_date, id)` serves the entries list and the daily-totals view, and is added by the versioned schema change (regenerated `schema.sql`).
- Holidays client: one `RestClient` client for holidays.v3 `GET /api/v3/PublicHolidays/{year}/{countryCode}`, address from `VORTEX_INTERFACE_URL_HOLIDAYS_V3`, with timeout. On failure the client logs the error once, with the interface key `holidays.v3`, the operation and the request identifier, and then signals the failure distinctly from an empty result (the holidays response carries `available: false` with an empty list). A genuine empty list is `available: true`.
- Country: read from a `country` claim of the JWT; a configured default (`app.default-country`) is used when absent.
- Frontend (`frontend/`): a Review page wrapped in `RequireSignIn`: MUI X Data Grid (sortable, server-side paging, locked rows marked), MUI X Charts bar chart with holiday marks, an "Everyone's entries" switch rendered only for Admin. When the holidays response is unavailable, the chart still renders without marks and shows an MUI Alert reading "Holiday marks are unavailable", which is also the text alternative for screen readers (`role="status"`). Calls go through `apiFetch()` with Zod schemas and TanStack Query. The UI role only hides the control; the server enforces it.

## Data

- `locked_week(week_start DATE primary key, locked_by, locked_at)`: entity plus regenerated `db/schema.sql`. Week start must be a Monday. Never deleted.
- View `daily_totals` in `db/objects.sql`: total hours per day per user, and a second view or query across all users. Qualified with `{schema}`.
- Stored procedure `lock_week` in `db/objects.sql`: validates Monday, inserts the row, and errors if already locked.
- Locked-week enforcement, business rule: a Java service (`LockedWeekService`) holds the rule that an entry whose date falls in a locked week cannot be inserted or updated, for everyone including Admins. Controllers call this service and hold no part of the rule; the service reads `locked_week` through its repository. A plain JUnit test covers the rule with the repository mocked, so it runs without a server. The save path maps a refusal to problem details. Entries read carry a `locked` flag computed against `locked_week`.
- Locked-week enforcement, backstop: a trigger in `db/objects.sql` on the entries table rejects insert or update of an entry whose date falls in a locked week, for everyone including Admins. It only guards against a code path that skips the service; the service is the first line and gives the user-facing error. A repository test on the throwaway database proves the trigger rejects such a write.
- Decision record: holding the week lock as an irreversible rule (a `locked_week` row is never deleted) with a database trigger as backstop is listed under Key Decisions in ARCHITECTURE.md, with its reason and the rejected options: (a) the rule in the service only, with no database guard; (b) the rule in the trigger only, with no service rule; (c) a deletable or reversible lock that an Admin can lift.

## Interfaces

- holidays.v3 `GET /api/v3/PublicHolidays/{year}/{countryCode}` (consumed).
- Internal endpoints above, documented by springdoc.

## Rules this capability touches

- ACC-001/ACC-002: all endpoints need sign-in; Admin-only checks by `@PreAuthorize` on the server.
- ACC-003: locking writes an audit record (who, what, when) in `locked_week`.
- API-104: the entries list takes a page and a page size with a maximum.
- API-103: errors are problem details with the request identifier.
- API-106/ARC-105/AVL-002: the Holidays client sets its timeout and error mapping in one place; no retry beyond a safe GET.
- DATA-102: schema changes are versioned in `schema.sql`/`objects.sql`.
- A11Y-001: table and chart have accessible names and a text alternative.

## Target design

### Components

- Backend (`backend/`, package `entry`): a paged, sortable list controller (default newest first; `scope=everyone` requires the Admin role, else 403 problem details), a daily-totals endpoint reading the database view, and an Admin-only week-lock endpoint that calls the stored procedure.
- Holidays client: one `RestClient` client for `holidays.v3`, with timeout and error mapping in one place; on failure it returns no holidays so the chart renders without marks. The country comes from the token's country claim, with a configured default when it is absent.
- Frontend (`frontend/`): a Review page in `RequireSignIn` with a MUI X Data Grid (sortable, locked rows marked), a MUI X Charts chart of hours per day with holiday marks, and an Everyone's entries switch rendered only for an Admin; the server enforces the role, the UI only hides the control. Calls use `apiFetch()`, Zod schemas and TanStack Query. Table and chart carry accessible names and a text alternative.

### Data

- Table `locked_week`: week start (a Monday, primary key), locked by, locked at; kept indefinitely, never deleted, no unlock. Entity and regenerated `db/schema.sql`.
- View `daily_totals` in `db/objects.sql`: total hours per day per user, plus totals across all users. The page does no summing.
- Stored procedure `lock_week` in `db/objects.sql`: checks the date is a Monday, inserts the row, errors if the week is already locked.
- A trigger in `db/objects.sql` on `time_entry` rejects an insert or update dated in a locked week, for everyone including Admins; the save path maps the error to problem details. Listed entries carry a locked flag.

### Interfaces

- Provided: GET `/api/entries`, GET `/api/entries/daily-totals`, POST `/api/weeks/{weekStart}/lock` (Admin only, 403 for a Reader), documented by springdoc.
- Consumed: `holidays.v3` (Holidays) GET `/api/v3/PublicHolidays/{year}/{countryCode}`, address from `VORTEX_INTERFACE_URL_HOLIDAYS_V3`, a timeout and a retry only because a GET is safe to repeat.

### Stack choices

MUI X Data Grid 9.19.0 and MUI X Charts 9.19.0; Spring Boot 4.2.0 with Spring Data JPA, SQL Server 2022 views, procedure and triggers; Spring RestClient 7.1.0 for Holidays; Spring Security 7.2.0 for the role checks. Tests: `@WebMvcTest` with Admin and Reader tokens, WireMock for Holidays, `@SpringBootTest` on the throwaway database for the view, procedure and trigger, Vitest, Playwright.
