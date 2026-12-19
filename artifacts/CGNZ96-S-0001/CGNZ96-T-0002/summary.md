# Summary — CGNZ96-T-0002

Site shell: header, 240px left nav rail (temporary drawer with a menu button on mobile), main, footer; public landing page at `/`; shared EmptyFrame, ErrorFrame (Retry) and LoadingFrame; not-found route inside the shell. HomePage removed; `e2e/home.spec.ts` rewritten.

## Files
- `frontend/src/components/AppShell.tsx` (+test), `EmptyFrame`, `ErrorFrame`, `LoadingFrame` (+tests)
- `frontend/src/pages/LandingPage.tsx` (+test); `HomePage` and its test deleted
- `frontend/src/App.tsx`, `frontend/src/theme.ts` (2px focus ring), `e2e/home.spec.ts`

## AC coverage
- Landing, navigation, layout: C-0001..C-0003, unit tests and locked acceptance pass.
- Empty/error frames: component tests for C-0004/C-0005; their locked e2e deferred to CGNZ96-I-0003 (needs /review-entries).

## Deviations
- Nav label "Record a time entry" (locked test), Account link in header (locked test needs every nav target linked from the landing page). No `@mui/icons-material` dependency: menu icon is an inline SvgIcon.
- Design check: see design-check.md; breadcrumbs, user block and the landing role card are not built.

## Verification
`verify-full` equivalent run: versions, frontend typecheck/lint/tests, format, root tests, e2e: exit 0. Backend `./mvnw -B -q test`: see work log.

CODE-REVIEW: self-review — sub-agent not used; reviewed diff against the ACs and mockups; fixed the jsdom-hidden rail (CSS media rule instead of useMediaQuery) and strict-locator double links on the landing page; rejected adding a header CTA (breaks locked C-0001).
