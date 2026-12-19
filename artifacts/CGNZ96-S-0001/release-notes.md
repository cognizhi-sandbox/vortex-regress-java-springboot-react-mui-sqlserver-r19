---
artifact: release-notes
spec: 1
status: complete
author_role: planning
sprint: CGNZ96-S-0001
capability brief: CGNZ96-I-0001
branch: vortex/sprint/cgnz96-s-0001-cccacc20
upstream: [artifacts/CGNZ96-S-0001/qa-test-report.md]
---

# Release notes — CGNZ96-S-0001

## Added
- A landing page at the root that names Time entries, explains it in one line and links to Record a time entry and Review entries. (CGNZ96-T-0002)
- One navigation rail on the left of every page with a link back to the landing page and one entry per primary area; the current page is highlighted. On small screens it opens from a menu button. (CGNZ96-T-0002)
- A shared page layout of header, navigation, content and footer, with sign in and sign out in the header. (CGNZ96-T-0002)
- Shared empty, error (with a Retry button) and loading frames for pages to reuse. (CGNZ96-T-0002)

## Changed
- The navigation moved from a top bar to a left rail, and the sample "Hello, world" home page is gone. (CGNZ96-T-0002)
- Keyboard focus shows a 2px ring. (CGNZ96-T-0002)

## Not included
- The Record a time entry and Review entries pages: they are built by CGNZ96-I-0002 and CGNZ96-I-0003.
- The mockups' user block, breadcrumbs and landing role card.

## Verification
Verified at integration QA, pass — see `artifacts/CGNZ96-S-0001/qa-test-report.md`.

## Compliance / Control Evidence
| Control | Evidence | Location | Status | Exception |
| --- | --- | --- | --- | --- |
| Release contents recorded | this file | `artifacts/CGNZ96-S-0001/release-notes.md` | Satisfied | — |
| Release verified before land | QA pass verdict | `artifacts/CGNZ96-S-0001/qa-test-report.md` | Satisfied | — |
