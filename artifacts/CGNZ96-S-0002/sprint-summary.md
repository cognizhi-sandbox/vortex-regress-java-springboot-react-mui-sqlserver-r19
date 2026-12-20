---
artifact: sprint-summary
spec: 1
status: complete
author_role: planning
sprint: CGNZ96-S-0002
capability brief: CGNZ96-I-0002
branch: vortex/sprint/cgnz96-s-0002-d25c2129
upstream: [artifacts/CGNZ96-S-0002/SPRINT-PLAN.md, artifacts/CGNZ96-S-0002/qa-test-report.md]
---

# Sprint summary — CGNZ96-S-0002

Goal: CGNZ96-I-0002, Record a time entry.

## Tickets

| Key | Type | Title | Outcome |
| --- | --- | --- | --- |
| CGNZ96-T-0006 | FEATURE | Record a time entry: save endpoint, database, Notification call and entry form | Done; see `CGNZ96-T-0006/summary.md` |
| CGNZ96-T-0008 | TASK | QA rework round 1 (CGNZ96-C-0044) | Done; no product change, fixed by locked suite v11 (`CGNZ96-T-0008/summary.md`) |
| CGNZ96-T-0010 | TASK | Integration QA report | Done; `qa-test-report.md` |
| CGNZ96-T-0011 | TASK | QA mutation run: Stryker config | Done; `inPlace` set in `frontend/stryker.config.json` (`CGNZ96-T-0011/fix-note.md`) |
| CGNZ96-T-0012 | TASK | QA mutation round: record-time-entry tests | Done; tests only (`CGNZ96-T-0012/fix-note.md`) |
| CGNZ96-T-0013 | TASK | Sprint close bundle | This record |

## What shipped

A signed-in Reader or Admin can record a time entry at `/record-time-entry`. The backend adds `POST /api/entries` (Spring MVC controller, service, JPA entity `time_entry` and repository), with server-side validation, problem-details errors, a note-tidy database trigger, the `entries.saved` counter and one log line per save. The Notification service (`notification.v1`, `POST /v1/notifications`) is called in the background after the commit and its failure never blocks the save. The frontend adds the React Hook Form with a Zod schema and the saved confirmation, built to the approved mockups. No endpoint deletes an entry.

## Divergence from plan

Backlog matched `SPRINT-PLAN.md` (one FEATURE). Four QA tasks were added during integration QA: a rework round, the QA report, and two mutation-testing fixes. The save response gained `userId` (defect D1, found in QA, fixed in place). `/actuator/prometheus` was made public because a locked case reads it without a token; other actuator paths still need a token.

## Verification

`verify-full` exited 0 (backend 71, frontend 59, root 14, E2E 4 passed). Details in `qa-test-report.md` and `integration-defects-resolution.md`.

## Known Issues

The sprint was not conditionally approved, but one limitation remains: locked acceptance cases C-0035 and C-0036 (and 12 cases of later capabilities) read back through `GET /api/entries`, which Review entries builds. They are disputed as locked-test faults and cannot pass until that capability ships. Platform issue PI-0010 records that the handoff CI failed on acceptance steps marked continue-on-error.

## Defects Raised

None filed as separate tickets. Defect D1 (save response lacked the user, C-0025) was found and fixed in place during QA.

## Retrospective

Went well: one FEATURE kept the change whole; the design check measured all six mockups; QA found and fixed D1 in place.

Could improve: locked tests that depend on a later capability's endpoint caused several merge-gate returns and wasted CI cycles; a read-back helper should use only endpoints of its own capability. The Stryker sandbox problem showed that mutation config should be tried before QA.

## Compliance / Control Evidence

| Control | Evidence |
| --- | --- |
| Tested before release | `qa-test-report.md`, `integration-test-result.md` |
| Defects resolved | `integration-defects-resolution.md` |
| Access control by role | `ReaderSignInTest`, `AdminSignInTest` (`CGNZ96-T-0006/summary.md`) |
| Design fidelity | `CGNZ96-T-0006/design-check.md` |
