## Components

- Backend (`backend/`, package `com.example.app.entry`): `TimeEntryController` (POST `/api/entries`, `@PreAuthorize("hasAnyRole('Admin','Reader')")`), `TimeEntryRepository` (Spring Data JPA), `TimeEntry` entity, request record with Jakarta Bean Validation (`@DecimalMin(exclusive)` 0, `@DecimalMax` 24, `@PastOrPresent` date, `@Size(max=500)` note), and `NotificationClient`. The controller takes the request record as `@Valid @RequestBody`, so every field is narrowed to its declared type and rules before business logic runs. Unknown properties are refused (`spring.jackson.deserialization.fail-on-unknown-properties=true`), and a validation failure answers 400 as RFC 9457 problem details.
- Request body size limit: a request body to POST `/api/entries` over 8 KB (8192 bytes) is refused with 413 as RFC 9457 problem details, before it is read into the request record. The limit is a setting (`app.entry.max-body-bytes`, default 8192, read from the environment), enforced by one servlet filter that checks `Content-Length` and caps the bytes read from the stream when the length is absent or chunked. The note is limited to 500 characters, so a valid body is well under this limit.
- Frontend (`frontend/`): an entry page wrapped in `RequireSignIn`, a React Hook Form with a Zod schema (same rules), fields labelled Date, Hours, Note and a Save button; submitted via `apiFetch()` and a TanStack Query mutation.

## Data

Table `time_entry`: id, user (subject from the token), entry_date, hours (decimal), note (nullable, 500), created_at. No delete path. Note tidying is done in the database by an `INSTEAD OF`/`AFTER INSERT, UPDATE` trigger in `db/objects.sql` that trims and collapses runs of spaces, so every save path stores the same note. Several entries per user and date are allowed: no unique constraint, no daily total limit. Schema regenerated with `regenerate-schema`.

## Interfaces

- notification.v1 `POST /v1/notifications` through a `RestClient` client reading `VORTEX_INTERFACE_URL_NOTIFICATION_V1`, with a short timeout and no unsafe retry. The call happens after the save; failures are caught, logged, and do not change the response.
- Errors use RFC 9457 problem details, one shape for every error response. Each problem details body carries the request identifier, the same one that is in the log lines and the outgoing calls for that request, so support can find the log line. No stack trace or internal name reaches the client.

## Observability and performance

Health: Actuator liveness at `/actuator/health/liveness` and readiness at `/actuator/health/readiness`; readiness checks the SQL Server connection.

Metrics (OBS-104): Micrometer, exposed at `/actuator/prometheus`.
- Request rate, error rate and duration for each route come from the Spring MVC server metrics (`http.server.requests`, tagged by method, route template, status and outcome), with duration histograms so p95 can be read.
- Each outside system has client metrics from the one `RestClient` configured for it (`http.client.requests`, tagged by interface key, for example `notification.v1`): call rate, error rate and duration.
- Resource use is reported by the JVM, Tomcat thread and HikariCP connection pool metrics (how full each is).
- A business `Counter` of saved entries is kept as well.

Request identifier (OBS-101): the first servlet filter in the chain gives every request an identifier, taking a valid one from the `X-Request-Id` header or generating one. The filter puts it in the logging context (MDC), sends it as `X-Request-Id` on the Notification call, and the error handler returns it in every RFC 9457 problem details response (`requestId` property).

Logs (OBS-102): the application writes one SLF4J log line per save and one per error, as JSON lines in Elastic Common Schema through Logback, on standard output only, never to a file. Each line carries level, timestamp and request identifier. Lines hold identifiers (entry id, user id) and never personal data or free-text fields.

Performance (PERF-001): the target for `POST /api/entries` is p95 at most 300 ms. The request is one insert in one transaction. The Notification call is not made inside the transaction or the request: after the insert commits, the notification is sent in the background, with a connect and read timeout of 2 s set in the Notification client, so its latency does not count against the request time. A failed send is logged once with the request identifier and does not fail the save.

## Target design

### Components

- Backend (`backend/`, package `com.example.app.entry`): `TimeEntryController` (POST `/api/entries`, Admin or Reader role checked by `@PreAuthorize`), a Spring Data JPA `TimeEntryRepository`, the `TimeEntry` entity, a request record validated by Jakarta Bean Validation, and a `NotificationClient`. The controller answers a record, never the entity. No endpoint deletes an entry.
- Frontend (`frontend/`): an entry page in `RequireSignIn` with a React Hook Form and a Zod schema carrying the same rules as the server, fields labelled Date, Hours and Note, and a Save button; the request goes through `apiFetch()` and a TanStack Query mutation.
- Observability: Actuator health, a Micrometer `Counter` of saved entries at `/actuator/prometheus`, one SLF4J log line per save.

### Data

- Table `time_entry`: id, user (token subject), entry date, hours (decimal), note (nullable, 500 characters), created time. Several entries per user and date; no unique key and no daily total limit; kept indefinitely.
- A database trigger in `db/objects.sql` trims the note and collapses runs of spaces on every insert or update, so every way of saving stores the same note. `db/schema.sql` is regenerated from the entity.

### Interfaces

- Provided: POST `/api/entries`, 401 without sign-in, 400 problem details (RFC 9457) when hours are not more than 0 and at most 24, the date is in the future, or the note is over 500 characters.
- Consumed: `notification.v1` (Notification) POST `/v1/notifications` through one `RestClient` client, address from `VORTEX_INTERFACE_URL_NOTIFICATION_V1`, a short timeout and no retry. It is called after the save; a failure is caught and logged and the response stays a success. The save answers within one second.

### Stack choices

Spring Boot 4.2.0, Spring Data JPA 4.2.0 and Hibernate 7.4.15.Final over SQL Server 2022; Hibernate Validator for the rules; Spring Security 7.2.0 resource server; Micrometer and Actuator for health and the metric; React Hook Form 7.93.0 with Zod 4.6.7. Tests: JUnit with `@WebMvcTest`, WireMock for Notification, `@SpringBootTest` on the throwaway database for the trigger, Vitest, Playwright.

## Planning notes (CGNZ96-T-0005)

Phases, in one FEATURE (CGNZ96-T-0006): 1 data model, 2 backend (save endpoint, Notification client, observability), 3 frontend form. Test-harness phase: JUnit (`@SpringBootTest` throwaway for the trigger, `@WebMvcTest` per role, WireMock for Notification), Vitest, one Playwright spec; the locked acceptance suite is never edited. CI phase: none needed, `.github/workflows/ci.yml` already runs on `vortex/**` pushes and pull requests.

## Spec discrepancies

- D1: locked acceptance cases read entries back through `GET /api/entries`, built by change `cgnz96-i-0003-review-entries`; the 14 cases that do are deferred to it.
- D2: this design names `X-Request-Id` / `requestId`; the code has `TraceIdFilter` (`traceparent`, `X-Trace-Id`, MDC `trace.id`). Reuse it; problem details carry `traceId`.
- D3: the note trigger is `AFTER INSERT, UPDATE`, as the existing sample trigger, not `INSTEAD OF`.
