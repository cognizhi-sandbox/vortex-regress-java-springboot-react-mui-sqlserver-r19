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

Locked acceptance suite v11 (informational, `npm run test:acceptance` and `npm run test:acceptance:e2e`, rerun on this ticket): API 18 passed, 12 failed; browser 5 passed, 11 failed. Every record-time-entry case passes except C-0035 and C-0036 (browser save, read back through GET /api/entries, a route of the later Review entries capability; disputed as locked-test faults). The other failures are review-entries and site-shell specs of other capabilities. See qa-test-report.md.

E2E-RESULT: chromium 4 passed, 0 failed, 0 skipped
