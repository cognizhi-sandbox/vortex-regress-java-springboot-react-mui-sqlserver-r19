## Components

- Backend (`backend/`): `entry` package gets a `GET /api/entries` controller (paged, sortable, default newest first; `scope=everyone` needs `hasRole('Admin')`, else 403 as problem details), `GET /api/entries/daily-totals` reading the view, `POST /api/weeks/{weekStart}/lock` (Admin only) calling the stored procedure through a repository/`JdbcTemplate` call.
- Holidays client: one `RestClient` client for holidays.v3 `GET /api/v3/PublicHolidays/{year}/{countryCode}`, address from `VORTEX_INTERFACE_URL_HOLIDAYS_V3`, with timeout. Failure returns an empty list, so the chart renders without marks.
- Country: read from a `country` claim of the JWT; a configured default (`app.default-country`) is used when absent.
- Frontend (`frontend/`): a Review page wrapped in `RequireSignIn`: MUI X Data Grid (sortable, locked rows marked), MUI X Charts bar chart with holiday marks, an "Everyone's entries" switch rendered only for Admin. Calls go through `apiFetch()` with Zod schemas and TanStack Query. The UI role only hides the control; the server enforces it.

## Data

- `locked_week(week_start DATE primary key, locked_by, locked_at)`: entity plus regenerated `db/schema.sql`. Week start must be a Monday. Never deleted.
- View `daily_totals` in `db/objects.sql`: total hours per day per user, and a second view or query across all users. Qualified with `{schema}`.
- Stored procedure `lock_week` in `db/objects.sql`: validates Monday, inserts the row, and errors if already locked.
- Locked-week enforcement: a trigger in `db/objects.sql` on the entries table rejects insert or update of an entry whose date falls in a locked week, for everyone including Admins; the save path maps the error to problem details. Entries read carry a `locked` flag computed against `locked_week`.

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
