---
artifact: qa-test-report
spec: 1
status: complete
author_role: validation
sprint: CGNZ96-S-0003
capability brief: CGNZ96-I-0003
branch: vortex/sprint/cgnz96-s-0003-461d5f52
upstream: [artifacts/CGNZ96-S-0003/SPRINT-PLAN.md]
downstream: [artifacts/CGNZ96-S-0003/sprint-summary.md]
---

# QA test report — CGNZ96-S-0003

## Executive Summary

Verdict: pass. The integrated branch for CGNZ96-I-0003 (Review entries) passed `verify-full` end to end, the locked acceptance suite (30 API and 16 browser tests) and every scenario of the delta spec. No functional defect was found. One small design fix (Lock a week dialog) was made in place. Tested on the throwaway-database build the project's own commands start; the staging deployment itself was not separately exercised.

## E2E Test Status

`npm run test:e2e`: 6 passed, 0 failed, 0 skipped. Acceptance: `30 passed` (API), `16 passed` (browser). Details in `integration-test-result.md`.

## Unit Test Results

Command: `verify-full` (versions, backend JUnit, frontend typecheck/lint/Vitest, format, root tests, E2E); final line `EXIT:0`. Counts from the output: frontend Vitest `15 files, 101 passed`; root Vitest `3 files, 14 passed`; backend Surefire reports 125 tests, 0 failures, 0 errors, 0 skipped. After the dialog fix: frontend typecheck, lint and Vitest 101 passed again, Prettier clean. Not run: `test-perf` (proving), `test-contract`, `test-mutation` (the platform runs mutation).

SCENARIO-VERDICT: Locked weeks storage / A locked week is recorded — pass (ReviewDatabaseTest, locking API spec)
SCENARIO-VERDICT: Locked weeks storage / A locked week is kept — pass (ReviewDatabaseTest; row persists, no delete path)
SCENARIO-VERDICT: Own entries table / Default order — pass (acceptance CGNZ96-C-0008)
SCENARIO-VERDICT: Own entries table / Sorting — pass (acceptance CGNZ96-C-0009)
SCENARIO-VERDICT: Daily totals chart / Totals shown — pass (database view, DailyTotalsServiceTest, acceptance API)
SCENARIO-VERDICT: Everyone's entries for Admin / Admin switches — pass (acceptance CGNZ96-C-0011; seen in my own run at 1440 and 390)
SCENARIO-VERDICT: Everyone's entries for Admin / Admin switches back — pass (acceptance CGNZ96-C-0012)
SCENARIO-VERDICT: Holiday marks on the chart / Holiday inside the range — pass (HolidaysClientTest, acceptance with the Holidays stand-in)
SCENARIO-VERDICT: Country from the sign-in token / Claim present — pass (automated tests)
SCENARIO-VERDICT: Country from the sign-in token / Claim absent — pass (automated tests)
SCENARIO-VERDICT: Holidays service unavailable / Service fails — pass (my design run had no holidays stand-in: chart shown, "Holiday marks are unavailable" note, no error page)
SCENARIO-VERDICT: Locked entries visible and marked / Entry in a locked week — pass (acceptance CGNZ96-C-0017)
SCENARIO-VERDICT: Reader cannot see others' entries / Control hidden — pass (acceptance CGNZ96-C-0018)
SCENARIO-VERDICT: Reader cannot see others' entries / Server refuses — pass (ReaderSignInTest, acceptance API)
SCENARIO-VERDICT: Admin locks a week / Admin locks — pass (acceptance locking spec, ReviewDatabaseTest procedure)
SCENARIO-VERDICT: Admin locks a week / Reader refused — pass (acceptance CGNZ96-C-0021)
SCENARIO-VERDICT: Locked week is final / Add refused — pass (acceptance CGNZ96-C-0022)
SCENARIO-VERDICT: Locked week is final / Change refused — pass (acceptance CGNZ96-C-0023)
SCENARIO-VERDICT: Locked week is final / No unlock — pass (acceptance CGNZ96-C-0024)

## Regression guards

All cases of CGNZ96-T-0015 listed below already passed at its red commit. Each key appears in a test of the locked acceptance run (`test:acceptance` and `test:acceptance:e2e`, both exit 0) and in the backend/frontend tests of the green `verify-full`, so this sprint's run shows the behaviour working: CGNZ96-C-0004, C-0005 (shared empty and error frames, shell-frames.spec.ts), C-0021 (Reader cannot lock), C-0025, C-0026, C-0031, C-0032, C-0033, C-0035, C-0036, C-0037, C-0040, C-0041, C-0042, C-0043, C-0046 (record-a-time-entry API and form behaviour).

## Code Review

No notable concerns observed. Incidental: the Notification client logs a WARN on every saved entry in the acceptance run because no notification stand-in is running; the entry still saves. At 390px the chart's day-of-month labels overlap (see Design fidelity).

## Coverage Summary

No coverage tool was run (none is part of `verify-full`). Mutation testing is run by the platform and was not run by me.

## Design fidelity

Reference: `artifacts/CGNZ96-S-0003/design/MANIFEST.md` (8 mockups). Method: `design-measure.mjs` against the app on the acceptance profile signed in as Reader or Admin with seeded entries; output in `artifacts/CGNZ96-S-0003/qa/design/`. States not reached: a loaded holiday mark (no Holidays stand-in in my run), the load-error state, Locked pills on mobile.

Fixed in place: Lock a week dialog width (520px) and amber warning alert.

DESIGN-VERDICT: CGNZ96-MCK-15 differs — structure matches; chart is MUI X Charts, table is MUI X Data Grid, holidays are an amber bar plus chips
- RESIDUAL: CGNZ96-MCK-15 shell — mockup: own shell with Workspace group, breadcrumb, user name and role; built: the approved site shell (Home, Record, Review, Account, Sign out)
- RESIDUAL: CGNZ96-MCK-15 chart — mockup: hatched holiday column with flag; built: amber bar and chip list
DESIGN-VERDICT: CGNZ96-MCK-16 differs — switch card, all-users chart and Person column present; same chart, grid and shell residuals
- RESIDUAL: CGNZ96-MCK-16 table — mockup: person names; built: the user's identifier
DESIGN-VERDICT: CGNZ96-MCK-17 differs — dialog has title, week picker, undo warning and red confirm; fixed width and warning colour
- RESIDUAL: CGNZ96-MCK-17 dialog — mockup: close icon, calendar icon, lock icon on confirm, 14px label above the picker; built: none of these icons, floating label
DESIGN-VERDICT: CGNZ96-MCK-18 differs — empty, error and holiday states are drawn on one page; I reached only the empty-user view
- RESIDUAL: CGNZ96-MCK-18 states — mockup: the shared empty frame for a user with no entries; built: chart and table shown with no rows (not confirmed against the frame in my run)
DESIGN-VERDICT: CGNZ96-MCK-19 differs — mobile card list matches in structure
- RESIDUAL: CGNZ96-MCK-19 chart — mockup: readable day labels; built: day-of-month labels overlap at 390px
DESIGN-VERDICT: CGNZ96-MCK-20 differs — same as MCK-19 plus the Admin switch
- RESIDUAL: CGNZ96-MCK-20 page length — mockup: 1370px sample; built: longer because of 25 seeded rows per page
DESIGN-VERDICT: CGNZ96-MCK-21 differs — dialog present and full width on mobile; icon residuals as MCK-17
- RESIDUAL: CGNZ96-MCK-21 dialog — mockup: close and lock icons; built: none
DESIGN-VERDICT: CGNZ96-MCK-22 not built — I did not reach the load-error and holidays-unavailable states side by side; the holidays note was seen in the other runs
- RESIDUAL: CGNZ96-MCK-22 states — mockup: empty, error and holiday notes; built: only the holiday note observed

The design-conformance tool was not called: it is not in this session's tool list.

## Issues Found

None. No defects; see `integration-defects-resolution.md` (COMPLETE, no future-sprint DEFECT tickets).

## Recommendation

Proceed: fire `validation.all_acs_passed`. All 19 scenarios passed and the full gate is green. The design residuals are advisory for the design owner.
