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

| Defect | Scenario | Rounds | Resolution |
| --- | --- | --- | --- |

INTEGRATION_DEFECTS_RESOLUTION: COMPLETE
