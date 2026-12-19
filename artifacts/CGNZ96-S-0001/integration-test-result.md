---
artifact: integration-test-result
spec: 1
status: complete
author_role: validation
sprint: CGNZ96-S-0001
branch: vortex/sprint/cgnz96-s-0001-cccacc20
---

# Integration test result — CGNZ96-S-0001

## Command

`npm run test:e2e` (the last step of `verify-full`; Playwright project `chromium`, whole application started by `scripts/start.sh` on :8180/:5180).

```
Running 2 tests using 2 workers
✓  2 [chromium] › e2e/home.spec.ts:11:1 › the API reads a user through the frontend's /api (369ms)
✓  1 [chromium] › e2e/home.spec.ts:3:1 › the landing page links to both primary areas (320ms)
2 passed (5.9s)
```

| Spec | Result |
| --- | --- |
| e2e/home.spec.ts › the landing page links to both primary areas | passed |
| e2e/home.spec.ts › the API reads a user through the frontend's /api | passed |

No spec file ran none of its tests; 0 skipped.

## Acceptance suite (informational)

Command: `npx playwright test -c playwright.acceptance.config.ts --project=browser` → `13 failed`, `3 passed (2.3m)`.

| Case | Result |
| --- | --- |
| CGNZ96-C-0001 landing page links to every primary area | passed |
| CGNZ96-C-0002 global navigation with a home link on every page | passed |
| CGNZ96-C-0003 content inside header, navigation, footer | passed |
| CGNZ96-C-0004 empty frame on a page with no data | failed: `/review-entries` has no page yet (`getByTestId('empty-frame')` never appears) |
| CGNZ96-C-0005 error frame with retry | failed: same cause |
| 11 cases of record-time-entry and review-entries (C-0008, 0009, 0011, 0012, 0017, 0018, 0024, 0035, 0036, 0038, 0039) | failed: those pages belong to later capabilities, not built in this sprint |

C-0004 and C-0005 need the Review entries page, which a later capability builds; the shared frames themselves have passing Vitest component tests. Not filed as defects (sprint's own unfinished acceptance depends on a later capability).

E2E-RESULT: chromium 2 passed, 0 failed, 0 skipped
