# PLAN — CGNZ96-T-0002 Site shell

Change: `cgnz96-i-0001-bootstrap-landing-page-and` — read its `design.md` first. Frontend only; no backend, API, entity or schema change.

## Objective
One shared shell (header, 240px left nav rail, content, footer), a public landing page at `/`, and shared empty / error(retry) / loading frames. Delivers requirements Landing page, Global navigation, Shared page layout, Shared state frames (AC-1..AC-5).

## Steps
1. Boilerplate (tasks 1.1, 1.2): keep build/test tooling. `e2e/home.spec.ts` asserts "Hello, world" and "Ada Lovelace": rewrite its first test to the landing page (heading, links to both areas); keep the `/api/users/1` API test.
2. Shell (3.1, 3.2): rework `frontend/src/components/AppShell.tsx` from the AppBar top bar to header + permanent 240px MUI Drawer rail (temporary drawer with a menu button on mobile, per the 390px mockups) + `<main>` landmark + footer. Rail: `NavLink` to `/` (Home), "Record a time entry" -> `/record-time-entry`, "Review entries" -> `/review-entries`; active item highlighted; keep Account link. Sign in / sign out stay in the header. Landmarks: `header`, `nav`, `main`, `footer`. Update `AppShell.test.tsx`.
3. Landing (2.1, 2.2): new `pages/LandingPage.tsx` at `/` replacing `HomePage` (delete HomePage and its test; the `fetchUser` demo is not used by the landing). Public: do NOT wrap in `RequireSignIn`. Product name, one-line description, links to both primary areas. Test in `LandingPage.test.tsx`.
4. Frames (4.1-4.3): new `components/EmptyFrame.tsx`, `ErrorFrame.tsx` (props: `message`, `onRetry`; Retry button), `LoadingFrame.tsx` (CircularProgress with aria-label) plus tests. Retry is the caller's TanStack Query `refetch`.
5. Styling comes from the theme only (`design/tokens.mui.json` via `theme.ts`); 2px focus ring through theme overrides, no literal colours in components (see DESIGN.md).

## Design reference
Mockups in `artifacts/CGNZ96-S-0001/design/` (MANIFEST.md): landing-page = route `/`, default state, 1440 (mobile 390); site-shell = any page, e.g. `/account`, 1440 (mobile 390); empty-state = a page with no data, 1440 (mobile 390); error-state = a page whose load failed, 1440 (mobile 390). Render the route beside the mockup to compare.

## Spec discrepancies
- `design.md` says the shell wraps signed-in content in `RequireSignIn`, but scenario "A user opens the root route" needs the landing page without sign-in. Plan: shell and landing public; `RequireSignIn` is applied per page by later features. Spec not edited.
- Nav entries point at `/record-time-entry` and `/review-entries`, which later features create; until then they fall through to the router's not-found. No placeholder pages are added.
- Repo has no frontend page for the empty/error frames to be exercised by: they are verified by component tests, and the e2e covers landing + nav.

## File ownership
Owns: `frontend/src/App.tsx`, `frontend/src/components/AppShell.tsx` (+test), `frontend/src/components/{EmptyFrame,ErrorFrame,LoadingFrame}.tsx` (+tests), `frontend/src/pages/LandingPage.tsx` (+test), delete `frontend/src/pages/HomePage.tsx` (+test), `frontend/src/theme.ts` (focus ring only), `e2e/home.spec.ts`. Not owned: backend/, AccountPage, auth/, lib/api.ts.

## Fixed interface contracts (for later features)
- `ErrorFrame({ message?: string; onRetry: () => void })`, `EmptyFrame({ title: string; hint?: string; action?: ReactNode })`, `LoadingFrame({ label?: string })`, in `frontend/src/components/`.
- Nav is one array of `{ label, to }` in `AppShell.tsx`; later features do not add menus.

## Test harness and CI
Template already has Vitest (jsdom), Testing Library and Playwright (`e2e/`), and CI runs on `vortex/**` pull requests: no new harness or CI work.

## Definition of Done
AC-1..AC-5 met; frontend unit tests and the e2e smoke spec updated and green; no colour literals in components; keyboard-reachable nav and retry.
