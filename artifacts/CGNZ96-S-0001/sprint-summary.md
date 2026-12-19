---
artifact: sprint-summary
spec: 1
status: complete
author_role: planning
sprint: CGNZ96-S-0001
capability brief: CGNZ96-I-0001
branch: vortex/sprint/cgnz96-s-0001-cccacc20
upstream: [artifacts/CGNZ96-S-0001/SPRINT-PLAN.md, artifacts/CGNZ96-S-0001/qa-test-report.md]
---

# Sprint summary — CGNZ96-S-0001

## Tickets
| Ticket | Type | Title | Outcome |
| --- | --- | --- | --- |
| CGNZ96-T-0002 | FEATURE | Site shell: landing page, global navigation, shared layout and state frames | DONE (merged; see `CGNZ96-T-0002/summary.md`) |
| CGNZ96-T-0003 | TASK | Integration QA | DONE, verdict pass (`qa-test-report.md`) |
| CGNZ96-T-0004 | TASK | Sprint close bundle | This file and `release-notes.md` |

## What shipped
Sprint goal "CGNZ96-I-0001: Bootstrap, landing page and shared site shell" is met. The sample Hello page is replaced by a public landing page at `/` that names the product and links to each primary area. A 240px left navigation rail (a drawer behind a menu button on mobile) sits in a shared header, content and footer layout. Shared empty, error (with Retry) and loading frames are available for the later features. A 2px focus ring is in the theme.

## Divergence from plan
- The empty and error frame browser cases (C-0004, C-0005) drive `/review-entries`, which CGNZ96-I-0003 builds. They are covered by component tests now and pass in a browser once that page exists.
- The nav label is "Record a time entry" (locked acceptance test), not the mockup's "Record time entry". The Account link is in the header.
- The mockups' user block, "Workspace" rail label, breadcrumbs and landing role card were not built (design check, `qa-test-report.md` §Design fidelity).

## Verification
PASS. `verify-full` exited 0 on the integrated branch; no defects found. See `qa-test-report.md` and `integration-defects-resolution.md`.

## Defects Raised
None.

## Retrospective
- Went well: one FEATURE owned the whole change, so the shell, landing page and frames landed with no cross-ticket conflicts; the planned PLAN.md contracts needed no revision.
- Could improve: two acceptance cases depend on a page a later capability builds, so they could not pass in this sprint. Defer such cases to the capability that builds the page when linking them. Mockup elements that conflict with locked tests (nav label, header links) should be reconciled at planning, not found in design check.

## Compliance / Control Evidence
| Control | Evidence | Location | Status | Exception |
| --- | --- | --- | --- | --- |
| Change verified before release | QA report, pass verdict | `artifacts/CGNZ96-S-0001/qa-test-report.md` | Satisfied | — |
| Defects dispositioned | none found | `artifacts/CGNZ96-S-0001/integration-defects-resolution.md` | Satisfied | — |
| Tests executed | unit and E2E results | `artifacts/CGNZ96-S-0001/CGNZ96-T-0002/tdd-test-result.md` | Satisfied | — |
| Design fidelity checked | design check | `artifacts/CGNZ96-S-0001/CGNZ96-T-0002/design-check.md` | Satisfied | Residual differences listed in the QA report |
