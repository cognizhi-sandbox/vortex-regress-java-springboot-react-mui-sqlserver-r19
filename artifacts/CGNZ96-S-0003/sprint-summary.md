---
artifact: sprint-summary
spec: 1
status: complete
author_role: planning
sprint: CGNZ96-S-0003
capability brief: CGNZ96-I-0003
branch: vortex/sprint/cgnz96-s-0003-461d5f52
upstream: [artifacts/CGNZ96-S-0003/SPRINT-PLAN.md, artifacts/CGNZ96-S-0003/qa-test-report.md]
---

# Sprint summary — CGNZ96-S-0003

Goal: CGNZ96-I-0003, Review entries. Outcome: shipped whole; QA verdict pass.

## Tickets

| Key | Type | Title | Outcome |
| --- | --- | --- | --- |
| CGNZ96-T-0015 | FEATURE | Review entries: list, daily totals chart with holidays, Admin everyone's scope and week lock | Done, merged |
| CGNZ96-T-0016 | TASK | Integration QA report | Done |
| CGNZ96-T-0017 | TASK | Sprint close bundle | This document |

## What shipped

- A Review entries page (`/review-entries`) with a sortable, server-paged table (newest first, Locked label), a per-day hours chart with public-holiday marks, and the shared empty and error frames.
- Daily totals come from database views (`daily_totals`, `daily_totals_all`); the page does not compute them.
- Holidays client with 5 s timeout, 3 attempts and jittered backoff; country from the sign-in `country` claim, else `app.default-country`. If the service fails the chart shows without marks.
- Admin only: Everyone's entries switch and Lock a week (stored procedure `lock_week`). A trigger and the save path refuse adds and changes in a locked week for every user; there is no unlock. A Reader gets 403 on both.
- New `locked_week` and `audit_log` storage, audit triggers, and the regenerated `db/schema.sql`.

## Divergence from plan

- Audit rows take the user from the row (`user_id`, `locked_by`) instead of `SESSION_CONTEXT`, because every write already carries its user and a per-connection context broke direct database tests (PLAN D2 differed).
- The grid and chart load lazily after the page shell, after the merge gate failed the landing-page e2e on a cold Vite start.
- `SaveEntryRequest` accepts `entryDate` as an alias of `date`; the QueryClient retries a 401 twice.
- Four locked tests were disputed at red/green (C-0018 second step, C-0004, C-0005, C-0024); C-0004 and C-0005 were later rewritten by the Test Author and pass.
- Validation changed the Lock a week dialog in place to match the mockups (max width 520px, amber warning alert).

## Verification

Pass: `verify-full` green, locked acceptance suite 30 API and 16 browser tests, all 19 scenarios passed. See `qa-test-report.md` and `integration-defects-resolution.md`. Not run: proving, contract, mutation (platform-run).

## Defects Raised

None.

## Retrospective

Went well: one feature covered the whole change; scenario-by-scenario verdicts made QA traceable; design fidelity was measured and fixed in QA.

Could improve:
- Disputed locked tests cost review rounds; spec scenarios that depend on the Vite server (api-docs) should be settled before red.
- The merge gate caught a cold-start failure only in CI; check landing-page e2e after adding heavy page code.
- The Notification client logs a WARN per saved entry when no stand-in runs; a stand-in or quieter log would reduce noise.
- Chart day-of-month labels overlap at 390px (noted in QA design fidelity).

## Compliance / Control Evidence

| Control | Evidence |
| --- | --- |
| Acceptance criteria verified | `qa-test-report.md` (19 scenario verdicts) |
| Role checks on the server | ReaderSignInTest, acceptance CGNZ96-C-0018, C-0021 |
| Audit of data changes | audit triggers, `db/objects.sql` |
| Root docs | PRODUCT.md and ARCHITECTURE.md already at target state from planning; unchanged at close |
