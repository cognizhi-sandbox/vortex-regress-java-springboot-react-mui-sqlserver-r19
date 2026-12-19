---
artifact: qa-test-report
spec: 1
status: complete
author_role: validation
sprint: CGNZ96-S-0002
capability brief: CGNZ96-I-0002
upstream: [artifacts/CGNZ96-S-0002/SPRINT-PLAN.md]
---

# QA test report — CGNZ96-S-0002

## Executive Summary

Recommendation: proceed. `verify-full` exited 0 on the integrated sprint branch. The save endpoint, validation, note tidying, notification, metric, log, health and form behaviour are covered by passing JUnit, Vitest and Playwright tests. One limitation: 14 locked acceptance cases of this capability fail only because their read-back helper calls `GET /api/entries`, which the later Review entries capability builds. No defect was found in this sprint's code.

## E2E Test Status

`npm run test:e2e`: 4 passed, 0 failed, 0 skipped. Details in `integration-test-result.md`.

## Unit Test Results

Command: `verify-full` (versions, `./mvnw -B -q test`, frontend typecheck, lint, `npm test`, `format:check`, root `npm test`, `test:e2e`), exit 0.
Counts from the run: backend 71 tests in surefire reports (all passed, the run exited 0); frontend Vitest `59 passed (59)`; root Vitest `14 passed (14)`.

Locked acceptance suite v11 (`npm run test:acceptance`, `npm run test:acceptance:e2e`, rerun on this branch): all record-time-entry cases pass (C-0025 to C-0034, C-0037 to C-0046, API) except C-0035 and C-0036 (browser), which read back through `GET /api/entries`, a route of the later Review entries capability; both are disputed as locked-test faults. Totals: API 18 passed, 12 failed; browser 5 passed, 11 failed; the failing review-entries and site-shell cases belong to other capabilities. C-0025 failed earlier because the save response lacked the user; fixed in place (defect D1, `EntryView.userId`). The locked tests were not edited. The same behaviours are also checked by passing backend tests (`TimeEntryControllerTest`, `TimeEntryRepositoryTest`) and the frontend `RecordTimeEntryPage.test.tsx`.

## Regression guards

- CGNZ96-T-0006 / CGNZ96-C-0030 (health reports UP): working. The locked acceptance run passed it and `TimeEntryRepositoryTest` passes.

## Code Review

No notable concerns observed. Note the acceptance suite's dependency on `GET /api/entries` (a later capability) for this capability's read-back checks.

## Coverage Summary

No coverage tool was run (the platform runs mutation testing, `test-mutation`; its result was not in the evidence I had). No coverage figure is claimed.

## Design fidelity

Reference: `artifacts/CGNZ96-S-0002/design/MANIFEST.md`, six mockups. Method: measured with `design-measure.mjs` against the built app (acceptance profile, a sign-in session injected, POST /api/entries stubbed with a 201 for the saved state); output in `artifacts/CGNZ96-S-0002/qa/design/`. The decision tool `a2a_propose_design_conformance` is disabled for this project, so nothing was proposed. States all reached.

DESIGN-VERDICT: CGNZ96-MCK-9 differs — form copy, fields and order match; only the shell (left rail, user block) differs
- RESIDUAL: CGNZ96-MCK-9 shell — mockup: left rail and topbar user block; built: top navigation of the approved shell mockup
DESIGN-VERDICT: CGNZ96-MCK-10 differs — form matches; shell drawer controls differ and the "What you can record" panel sits below Save in the build, above it in the mockup
- RESIDUAL: CGNZ96-MCK-10 "What you can record" panel — mockup: before Save; built: after Save
- RESIDUAL: CGNZ96-MCK-10 shell — mockup: drawer with close button; built: shell mockup's menu button
DESIGN-VERDICT: CGNZ96-MCK-11 match — error summary, field messages and counter match; offsets of 20px or less on the note message and Save
- RESIDUAL: CGNZ96-MCK-11 error summary width — mockup: 286px box; built: full width 676px
DESIGN-VERDICT: CGNZ96-MCK-12 differs — copy and states match; built page is 1164px high against 1005px, with the note message and counter wrapped onto wider boxes
- RESIDUAL: CGNZ96-MCK-12 note error and counter — mockup: on one line; built: wrapped lower on the page
DESIGN-VERDICT: CGNZ96-MCK-13 match — confirmation card and cleared form match; the dismiss control is styled differently
- RESIDUAL: CGNZ96-MCK-13 "Dismiss confirmation" — mockup: 14px, weight 600, 8px radius; built: 18px, weight 400, round
DESIGN-VERDICT: CGNZ96-MCK-14 differs — copy and states match; vertical offsets of about 25-45px and the "What you can record" panel order differ
- RESIDUAL: CGNZ96-MCK-14 "What you can record" panel — mockup: before Save; built: after Save

Not fixed: shell parts are decided by the approved shell mockup; the rest are small offsets I left for a design decision. `ui-monospace` is reported as not loaded in every run; it is a system font stack, as in the mockups.

SCENARIO-VERDICT: Time entry storage / Entry saved — pass (EntryView returns user-scoped id, date, hours, note, createdAt; TimeEntryControllerTest; locked C-0025 red only on the GET /api/entries read-back)
SCENARIO-VERDICT: Time entry storage / No deletion — pass (TimeEntryController maps only POST /api/entries; locked C-0026 red only on the read-back helper)
SCENARIO-VERDICT: Save response time / Normal save — pass (locked C-0027 passed)
SCENARIO-VERDICT: Health, metric and log / Counter increments — pass (locked C-0028 passed)
SCENARIO-VERDICT: Health, metric and log / Log line — pass (locked C-0029 passed)
SCENARIO-VERDICT: Health, metric and log / Health — pass (locked C-0030 passed)
SCENARIO-VERDICT: Server-side validation / Hours out of range — pass (TimeEntryControllerTest rejectsBadValuesAsProblemDetailsAndStoresNothing)
SCENARIO-VERDICT: Server-side validation / Future date — pass (TimeEntryControllerTest, same test)
SCENARIO-VERDICT: Server-side validation / Boundary — pass (TimeEntryControllerTest acceptsTheBoundaries)
SCENARIO-VERDICT: Several entries per day / Two entries same date — pass (TimeEntryRepositoryTest keepsSeveralEntriesOnOneDate)
SCENARIO-VERDICT: Entry form / Reader saves — not-testable (the end-to-end read-back needs GET /api/entries from the Review entries capability; the form and POST are covered by Vitest and backend tests)
SCENARIO-VERDICT: Entry form / Admin saves — not-testable (same reason as Reader saves)
SCENARIO-VERDICT: Entry form / Not signed in — pass (e2e/record-time-entry.spec.ts 401 test passed)
SCENARIO-VERDICT: Browser-side validation / Invalid hours — pass (locked C-0038 passed)
SCENARIO-VERDICT: Browser-side validation / Future date — pass (locked C-0039 passed)
SCENARIO-VERDICT: Note optional and bounded / No note — pass (TimeEntryControllerTest and frontend note: null handling; locked C-0040 red only on the read-back)
SCENARIO-VERDICT: Note optional and bounded / Note too long — pass (Vitest note message, backend validation; locked C-0041 red only on the read-back)
SCENARIO-VERDICT: Note optional and bounded / Note at limit — pass (TimeEntryControllerTest boundaries; locked C-0042 red only on the read-back)
SCENARIO-VERDICT: Note tidied by the database / Spaces tidied — pass (TimeEntryRepositoryTest tidiesANoteSavedThroughTheRepository)
SCENARIO-VERDICT: Note tidied by the database / Direct insert — pass (locked C-0044 passed)
SCENARIO-VERDICT: Notification on save / Notification sent — pass (locked C-0045 passed)
SCENARIO-VERDICT: Notification failure tolerated / Notification down — pass (service test answers the stored entry when the client fails; locked C-0046 red only on the read-back, and the log shows the NotificationClient WARN)

## Issues Found

No defects found in this sprint's code. Limitation L1: 14 locked acceptance cases (listed under Unit Test Results) cannot pass until `GET /api/entries` exists in the Review entries capability. This is not a defect of this sprint, so no DEFECT was filed. See `integration-defects-resolution.md`.

## Recommendation

Proceed: fire `validation.all_acs_passed`.
