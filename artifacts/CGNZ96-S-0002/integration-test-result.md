---
artifact: integration-test-result
spec: 1
status: complete
author_role: validation
sprint: CGNZ96-S-0002
---
# Integration test result — CGNZ96-S-0002

Command: `npm run test:e2e` (Playwright, chromium, app started by scripts/start.sh on :8180/:5180), run as the last step of `verify-full` (exit 0).

Summary line: `4 passed (6.4s)`

| Spec | Test | Result |
| --- | --- | --- |
| e2e/home.spec.ts | the landing page links to both primary areas | passed |
| e2e/home.spec.ts | the API reads a user through the frontend's /api | passed |
| e2e/record-time-entry.spec.ts | the entry page shows its heading and asks for sign-in | passed |
| e2e/record-time-entry.spec.ts | saving an entry with no token answers 401 | passed |

No spec file was skipped.

Locked acceptance suite (informational, `npm run test:acceptance` and `npm run test:acceptance:e2e`): record-time-entry cases C-0027..30, 38, 39, 44, 45 pass. Cases C-0025, 26, 31-37, 40-43, 46 fail with `GET /api/entries answered 405`: their read-back helper calls the list endpoint of the later Review entries capability, which this sprint does not build (POST /api/entries is the only entries route). The review-entries and site-shell specs that fail belong to other capabilities. See qa-test-report.md.

E2E-RESULT: chromium 4 passed, 0 failed, 0 skipped
