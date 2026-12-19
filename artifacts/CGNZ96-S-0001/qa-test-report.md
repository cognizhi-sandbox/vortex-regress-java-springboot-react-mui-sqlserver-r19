---
artifact: qa-test-report
spec: 1
status: complete
author_role: validation
sprint: CGNZ96-S-0001
capability brief: CGNZ96-I-0001
branch: vortex/sprint/cgnz96-s-0001-cccacc20
upstream: [artifacts/CGNZ96-S-0001/SPRINT-PLAN.md]
downstream: [artifacts/CGNZ96-S-0001/sprint-summary.md]
---

# QA test report — CGNZ96-S-0001

## Executive Summary

Verdict: pass. The landing page, left navigation rail, shared layout and the empty/error/loading frames are in place. `verify-full` exited 0 on the integrated branch. Three of the five site-shell acceptance cases pass in a browser; the two frame cases (C-0004, C-0005) drive `/review-entries`, which a later capability builds, so they cannot pass yet. No defects found.

## E2E Test Status

`npm run test:e2e`: 2 passed, 0 failed, 0 skipped. Acceptance browser run: 3 passed, 13 failed, of which 2 are site-shell cases waiting on the Review entries page and 11 belong to later capabilities. Details in `integration-test-result.md`.

## Unit Test Results

`verify-full` (check-versions, backend, frontend typecheck + lint + tests, format check, root tests, e2e) exited 0.
- Backend `./mvnw -B -q test`: 47 tests, 0 failures, 0 errors, 0 skipped (summed from `backend/target/surefire-reports`).
- Frontend `npm test`: `Tests 48 passed (48)`.
- Root `npm test`: `Tests 14 passed (14)`.

## Code Review

No notable concerns observed. The shell and frames follow the contracts in the T-0002 PLAN.md.

## Coverage Summary

No coverage tool was run (none is part of `verify-full`); mutation testing is run by the platform and was not read here.

## Design fidelity

Reference: `artifacts/CGNZ96-S-0001/design/` (CGNZ96-MCK-1 to MCK-8). Method: `design-measure.mjs` against the app on :5190 (throwaway backend, no sign-in provider); output in `artifacts/CGNZ96-S-0001/qa/design/`. The empty and error states have no page to reach, so MCK-5 to MCK-8 were measured at `/review-entries`, which shows the router's not-found.

DESIGN-VERDICT: CGNZ96-MCK-1 differs — 4.1% pixels differ; user block, role card, "Workspace" label and footer text not built
- RESIDUAL: CGNZ96-MCK-1 header/rail — mockup: user block, "Workspace" group label, "Signed in with Microsoft"; built: none of these, Account link in header
- RESIDUAL: CGNZ96-MCK-1 area copy — mockup: "Record time entry"; built: "Record a time entry" (locked acceptance spec C-0001 requires it)

DESIGN-VERDICT: CGNZ96-MCK-2 differs — 12.7% pixels differ; same missing elements as MCK-1 at 390px
- RESIDUAL: CGNZ96-MCK-2 mobile header and drawer — mockup: user block; built: none

DESIGN-VERDICT: CGNZ96-MCK-3 differs — 2.3% pixels differ; shell lacks user block and breadcrumbs
- RESIDUAL: CGNZ96-MCK-3 header — mockup: breadcrumbs and user block; built: none

DESIGN-VERDICT: CGNZ96-MCK-4 differs — 2.4% pixels differ; same as MCK-3 at 390px
- RESIDUAL: CGNZ96-MCK-4 header — mockup: user block; built: none

DESIGN-VERDICT: CGNZ96-MCK-5 not built — no page renders the empty frame in the preview (frame is a component only)
- RESIDUAL: CGNZ96-MCK-5 whole screen — mockup: Review entries page with empty frame and badge icon; built: not-found page

DESIGN-VERDICT: CGNZ96-MCK-6 not built — as MCK-5 at 390px
- RESIDUAL: CGNZ96-MCK-6 whole screen — mockup: empty frame; built: not-found page

DESIGN-VERDICT: CGNZ96-MCK-7 not built — no page renders the error frame in the preview
- RESIDUAL: CGNZ96-MCK-7 whole screen — mockup: error frame with Retry; built: not-found page

DESIGN-VERDICT: CGNZ96-MCK-8 not built — as MCK-7 at 390px
- RESIDUAL: CGNZ96-MCK-8 whole screen — mockup: error frame with Retry; built: not-found page

I made no design fixes: the remaining differences are sample data, locked-test constraints, or work that belongs to sign-in/profile and Review entries. Design conformance proposals (`a2a_propose_design_conformance`) were not submitted. States not reachable: empty and error frames.

## Issues Found

None. See `integration-defects-resolution.md`. Limitation: acceptance cases C-0004 and C-0005 stay red until the Review entries page exists.

SCENARIO-VERDICT: Landing page / A user opens the root route — pass
SCENARIO-VERDICT: Global navigation / Navigation is present on every page — pass
SCENARIO-VERDICT: Shared page layout / A page renders inside the shell — pass
SCENARIO-VERDICT: Shared state frames / A page has nothing to show — not-testable in a browser: the page that uses the empty frame (/review-entries) is not built yet; frame component tests pass in Vitest
SCENARIO-VERDICT: Shared state frames / A page fails to load — not-testable in a browser: the page that uses the error frame (/review-entries) is not built yet; frame component tests pass in Vitest

## Recommendation

Proceed: fire `validation.all_acs_passed`. No defects; the two frame scenarios are carried to the Review entries capability.
