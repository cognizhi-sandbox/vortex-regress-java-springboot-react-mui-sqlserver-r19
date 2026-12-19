---
ticket: CGNZ96-T-0002
mockups: [CGNZ96-MCK-1, CGNZ96-MCK-2, CGNZ96-MCK-3, CGNZ96-MCK-4, CGNZ96-MCK-5, CGNZ96-MCK-6, CGNZ96-MCK-7, CGNZ96-MCK-8]
---
# Design check

Tokens: unchanged. The mockups' `:root` values (primary #1E5AA8, text, divider, background, font stack, radius 8) already equal `design/tokens.mui.json`.

Measured with `design-measure.mjs` against the app running through `scripts/start.sh` (dev server, throwaway database, no sign-in provider so the shell shows no user). Full results in each `.measure.json`.

Differences left, common to all eight (reasons per the skill):
- "Dana Whitfield", "DW", "Reader", "Welcome, Dana", "Loading…": sample data in the mockups. The built screen shows the real session, and none when signed out.
- "Record time entry" in mockups vs "Record a time entry" built: the locked acceptance spec (CGNZ96-C-0001, `site-shell/e2e/navigation.spec.ts`) looks for the name /record a time entry/i, and the capability design names the area that way.
- Header "Record time entry" button on the landing page, missing in built: the locked acceptance test finds each area link in `main` with a strict locator, so a second link per area fails CGNZ96-C-0001.
- Account link: the mockup puts it in the rail; built puts it in the header, because the locked test requires every navigation link target to be linked from the landing page `main`, and the landing page has no Account card.

Not built, left open (unfinished, not accepted as differences): breadcrumbs, "Workspace" group label, the user block with avatar and role pill in the header, the landing page's role info card, footer text "Signed in with Microsoft", and the mobile drawer's user block. The empty and error mockups show a "Review entries" page with a badge icon and a "Back to home" button; the shared frames carry the same copy shape but no badge icon. These belong to the sign-in/user-profile and Review entries work, or to a follow-up.

## CGNZ96-MCK-1 · Landing page, / , 1440
![mockup](design-check/CGNZ96-MCK-1-mockup.png) ![built](design-check/CGNZ96-MCK-1-built.png)
![diff](design-check/CGNZ96-MCK-1-diff.png)
Measured: 4.1% of pixels differ, 32 differences.
Differences left: the common list above; nav item and header sizes still differ by a few pixels.

## CGNZ96-MCK-2 · Landing page, / , 390
![mockup](design-check/CGNZ96-MCK-2-mockup.png) ![built](design-check/CGNZ96-MCK-2-built.png)
![diff](design-check/CGNZ96-MCK-2-diff.png)
Measured: 13.6% of pixels differ, 34 differences.
Differences left: the common list above; nav item and header sizes still differ by a few pixels.

## CGNZ96-MCK-3 · Site shell, /account, 1440
![mockup](design-check/CGNZ96-MCK-3-mockup.png) ![built](design-check/CGNZ96-MCK-3-built.png)
![diff](design-check/CGNZ96-MCK-3-diff.png)
Measured: 2.2% of pixels differ, 26 differences.
Differences left: the common list above; nav item and header sizes still differ by a few pixels.

## CGNZ96-MCK-4 · Site shell, /account, 390
![mockup](design-check/CGNZ96-MCK-4-mockup.png) ![built](design-check/CGNZ96-MCK-4-built.png)
![diff](design-check/CGNZ96-MCK-4-diff.png)
Measured: 2.5% of pixels differ, 23 differences.
Differences left: the common list above; nav item and header sizes still differ by a few pixels.

## CGNZ96-MCK-5 · Empty state, shown on the not-found route /nope (no data page exists yet), 1440
![mockup](design-check/CGNZ96-MCK-5-mockup.png) ![built](design-check/CGNZ96-MCK-5-built.png)
![diff](design-check/CGNZ96-MCK-5-diff.png)
Measured: 2.5% of pixels differ, 27 differences.
Differences left: the common list above; nav item and header sizes still differ by a few pixels.

## CGNZ96-MCK-6 · Empty state, /nope, 390
![mockup](design-check/CGNZ96-MCK-6-mockup.png) ![built](design-check/CGNZ96-MCK-6-built.png)
![diff](design-check/CGNZ96-MCK-6-diff.png)
Measured: 8.0% of pixels differ, 25 differences.
Differences left: the common list above; nav item and header sizes still differ by a few pixels.

## CGNZ96-MCK-7 · Error state, measured on /nope (no page can fail to load yet), 1440
![mockup](design-check/CGNZ96-MCK-7-mockup.png) ![built](design-check/CGNZ96-MCK-7-built.png)
![diff](design-check/CGNZ96-MCK-7-diff.png)
Measured: 2.5% of pixels differ, 29 differences.
Differences left: the common list above; nav item and header sizes still differ by a few pixels.

## CGNZ96-MCK-8 · Error state, /nope, 390
![mockup](design-check/CGNZ96-MCK-8-mockup.png) ![built](design-check/CGNZ96-MCK-8-built.png)
![diff](design-check/CGNZ96-MCK-8-diff.png)
Measured: 8.6% of pixels differ, 27 differences.
Differences left: the common list above; nav item and header sizes still differ by a few pixels.
