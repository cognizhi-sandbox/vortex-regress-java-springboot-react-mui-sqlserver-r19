## Components

- Backend (`backend/`, package `com.example.app.entry`): `TimeEntryController` (POST `/api/entries`, `@PreAuthorize("hasAnyRole('Admin','Reader')")`), `TimeEntryRepository` (Spring Data JPA), `TimeEntry` entity, request record with Jakarta Bean Validation (`@DecimalMin(exclusive)` 0, `@DecimalMax` 24, `@PastOrPresent` date, `@Size(max=500)` note), and `NotificationClient`.
- Frontend (`frontend/`): an entry page wrapped in `RequireSignIn`, a React Hook Form with a Zod schema (same rules), fields labelled Date, Hours, Note and a Save button; submitted via `apiFetch()` and a TanStack Query mutation.

## Data

Table `time_entry`: id, user (subject from the token), entry_date, hours (decimal), note (nullable, 500), created_at. No delete path. Note tidying is done in the database by an `INSTEAD OF`/`AFTER INSERT, UPDATE` trigger in `db/objects.sql` that trims and collapses runs of spaces, so every save path stores the same note. Several entries per user and date are allowed: no unique constraint, no daily total limit. Schema regenerated with `regenerate-schema`.

## Interfaces

- notification.v1 `POST /v1/notifications` through a `RestClient` client reading `VORTEX_INTERFACE_URL_NOTIFICATION_V1`, with a short timeout and no unsafe retry. The call happens after the save; failures are caught, logged, and do not change the response.
- Errors use RFC 9457 problem details.

## Observability and performance

Actuator health, a Micrometer `Counter` of saved entries exposed at `/actuator/prometheus`, and one SLF4J log line per save. The save path is one insert plus a bounded-timeout notification call, targeting under one second.
