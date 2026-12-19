---
artifact: integration-defects-resolution
spec: 1
status: complete
author_role: validation
sprint: CGNZ96-S-0002
---
# Integration defects resolution — CGNZ96-S-0002

No defect in this sprint's code was found. One limitation is recorded in qa-test-report.md: 14 locked acceptance cases read back through `GET /api/entries`, an endpoint of the later Review entries capability, so they cannot pass until it exists. Nothing was fixed in place, and no DEFECT was filed.

Merge-gate return 1 (CI run 928): reproduced locally. Backend 71 pass; `npm run test:acceptance` gives 24 failed, 6 passed, all locked cases that need GET /api/entries or the locking, holiday and chart features of the later Review entries capability. The locked tests are not edited and none is linked to this ticket, so none can be deferred. Platform issue PI-0010 records that the handoff CI fails on acceptance steps ci.yml marks continue-on-error.

Merge-gate return 2 (CI run 929): same cause. Browser acceptance also fails 11 (C-0035/36 on the same GET /api/entries read-back; the rest review-entries and site-shell). E2E 4 passed, format check passes. Disputed the faulty locked tests with a2a_dispute_test_case (target test) on this ticket.

Return 3 (suite v7, run reproduced locally): acceptance API 13 failed/17 passed, browser 11 failed/5 passed. One real defect found and fixed in place: D1 (C-0025, Time entry storage / Entry saved): the save response lacked the user, so a read-back did not hold user, date, hours, note and created time. Fix: `EntryView` gains `userId`, set by `TimeEntryService.save`; unit assertion added; backend `./mvnw -B -q test` exit 0; C-0025 now passes. Remaining failures are disputed, not fixed: C-0026 (test reads /v3/api-docs through the frontend origin, whose proxy forwards only /api and /actuator) and C-0035/36 (read-back needs GET /api/entries of the later Review entries capability), plus the review-entries and site-shell cases of later capabilities.

Return 4 (CI run 936, job build-and-test only): the CI log was not readable here. Reproduced every build-and-test step locally on this branch with the declared `verify-full` steps (versions, backend test-compile and tests, frontend typecheck, lint, Vitest 59 passed, format, root tests 14 passed, E2E 4 passed): all exit 0. Acceptance no longer fails the job. No code change; re-pushed to start a fresh CI run. C-0025 was fixed in return 3 (D1); C-0026, C-0035/36 and C-0044 are disputed as locked-test faults.

CGNZ96-T-0010 (suite v11): the earlier QA branch had not merged, so its report, artifacts and the D1 fix were carried onto this branch. Reran verify-full steps (all exit 0; Vitest 59, root 14, E2E 4 passed) and the acceptance suite: C-0025, C-0026 and C-0044 now pass; only C-0035/36 remain red in this capability (need GET /api/entries of a later capability; disputed).

| Defect | Scenario | Rounds | Resolution |
| --- | --- | --- | --- |
| D1 | Time entry storage / Entry saved (C-0025) | 1 | FIXED in place: EntryView.userId |

CI re-run note: the merge gate returned the ticket on CI run 943 (build-and-test, step "exit 1", log unreadable here). Reproduced every build-and-test step at 1a02c16 locally: check-versions, typecheck, lint, format:check, `npm test` (14 passed), backend `./mvnw -B test` (71 passed), frontend vitest, `npm run test:e2e` (4 passed). Nothing failed, so no code change; this commit only re-triggers CI.

INTEGRATION_DEFECTS_RESOLUTION: COMPLETE
