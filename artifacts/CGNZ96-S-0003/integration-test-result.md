---
artifact: integration-test-result
spec: 1
status: complete
author_role: validation
sprint: CGNZ96-S-0003
capability brief: CGNZ96-I-0003
branch: vortex/sprint/cgnz96-s-0003-461d5f52
upstream: [artifacts/CGNZ96-S-0003/SPRINT-PLAN.md]
downstream: [artifacts/CGNZ96-S-0003/qa-test-report.md]
---

# Integration test result — CGNZ96-S-0003

Command (the `verify-full` slot, last step): `npm run test:e2e` (Playwright, project chromium, app started by the config on :8180/:5180). Run as part of the whole chain; the earlier steps (versions, backend, frontend, format, root tests) also passed.

Playwright summary, verbatim: `6 passed (7.2s)`

| Spec | Test | Result |
| --- | --- | --- |
| e2e/home.spec.ts | the API reads a user through the frontend's /api | passed |
| e2e/home.spec.ts | the landing page links to both primary areas | passed |
| e2e/record-time-entry.spec.ts | the entry page shows its heading and asks for sign-in | passed |
| e2e/record-time-entry.spec.ts | saving an entry with no token answers 401 | passed |
| e2e/review-entries.spec.ts | the review page shows its heading and asks for sign-in | passed |
| e2e/review-entries.spec.ts | the review endpoints answer 401 with no token | passed |

No spec file ran zero tests; 0 skipped.

Additional executed runs against the same build (the locked acceptance suite, signed in through the stand-in provider):
- `npm run test:acceptance` (API): `30 passed (52.6s)`
- `npm run test:acceptance:e2e` (browser, Chromium): `16 passed (47.0s)`; re-run after the one fix below: `16 passed (35.4s)`

E2E-RESULT: chromium 6 passed, 0 failed, 0 skipped
