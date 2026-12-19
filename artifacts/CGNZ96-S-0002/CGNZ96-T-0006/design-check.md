---
ticket: CGNZ96-T-0006
mockups: [CGNZ96-MCK-9, CGNZ96-MCK-10, CGNZ96-MCK-11, CGNZ96-MCK-12, CGNZ96-MCK-13, CGNZ96-MCK-14]
---
# Design check

Tokens changed to match the mockups: theme `MuiButton` text is not upper-cased, `MuiFormHelperText` has no side margin, 12px text and an error colour of the palette's `error.dark`. Palette, font and radius already matched the mockups' `:root` values, so they are unchanged.

Measured with design-measure.mjs against the built app (acceptance profile, sign-in session injected, POST /api/entries stubbed with a 201 for the saved state). Every screen's remaining shared-part differences are the site shell: the built shell (CGNZ96-T-0002, approved shell mockup) has a top navigation, the entry mockups draw a left rail, a topbar user block and a mobile drawer. The approved site shell mockup decides the shell, so those differences are left (shell mockup vs CGNZ96-MCK-9, CGNZ96-MCK-10, CGNZ96-MCK-11, CGNZ96-MCK-12, CGNZ96-MCK-13, CGNZ96-MCK-14).

## CGNZ96-MCK-9 · Record time entry, empty form (/record-time-entry, 1440)
![mockup](design-check/CGNZ96-MCK-9-mockup.png) ![built](design-check/CGNZ96-MCK-9-built.png)
![diff](design-check/CGNZ96-MCK-9-diff.png)
Measured: 4.9% of pixels differ, 32 differences
Differences left:
- Shell items (left rail, topbar user block, "Workspace", breadcrumb "/", "Home", "Account", "Sign out", "Need help?" footer line, mobile drawer and its open/close buttons, "Record a time entry" nav label, shell heading box positions): the approved site shell mockup decides the shell; it disagrees with CGNZ96-MCK-9 on those parts.
- `ui-monospace` reported as not loaded: it is a system font stack, as in the mockup; there is no web font to load.
- Sample data: the mockup's user "Dana Whitfield / Reader" and the shown date, hours and note; the screen shows the real data.
- Vertical offsets below the note field of about 12px and a few heights (the note box is 5 rows high, the mockup's textarea is 112px plus padding): MUI's multi-line field sizing; the layout, order and copy match.

## CGNZ96-MCK-10 · Record time entry, empty form (/record-time-entry, 390)
![mockup](design-check/CGNZ96-MCK-10-mockup.png) ![built](design-check/CGNZ96-MCK-10-built.png)
![diff](design-check/CGNZ96-MCK-10-diff.png)
Measured: 16.4% of pixels differ, 35 differences
Differences left:
- Shell items (left rail, topbar user block, "Workspace", breadcrumb "/", "Home", "Account", "Sign out", "Need help?" footer line, mobile drawer and its open/close buttons, "Record a time entry" nav label, shell heading box positions): the approved site shell mockup decides the shell; it disagrees with CGNZ96-MCK-10 on those parts.
- `ui-monospace` reported as not loaded: it is a system font stack, as in the mockup; there is no web font to load.
- Sample data: the mockup's user "Dana Whitfield / Reader" and the shown date, hours and note; the screen shows the real data.
- Vertical offsets below the note field of about 12px and a few heights (the note box is 5 rows high, the mockup's textarea is 112px plus padding): MUI's multi-line field sizing; the layout, order and copy match.

## CGNZ96-MCK-11 · Record time entry, validation errors (/record-time-entry, date 2026-12-21, hours 25, 512-char note, 1440)
![mockup](design-check/CGNZ96-MCK-11-mockup.png) ![built](design-check/CGNZ96-MCK-11-built.png)
![diff](design-check/CGNZ96-MCK-11-diff.png)
Measured: 8.8% of pixels differ, 39 differences
Differences left:
- Shell items (left rail, topbar user block, "Workspace", breadcrumb "/", "Home", "Account", "Sign out", "Need help?" footer line, mobile drawer and its open/close buttons, "Record a time entry" nav label, shell heading box positions): the approved site shell mockup decides the shell; it disagrees with CGNZ96-MCK-11 on those parts.
- `ui-monospace` reported as not loaded: it is a system font stack, as in the mockup; there is no web font to load.
- Sample data: the mockup's user "Dana Whitfield / Reader" and the shown date, hours and note; the screen shows the real data.
- Vertical offsets below the note field of about 12px and a few heights (the note box is 5 rows high, the mockup's textarea is 112px plus padding): MUI's multi-line field sizing; the layout, order and copy match.

## CGNZ96-MCK-12 · Record time entry, validation errors (390)
![mockup](design-check/CGNZ96-MCK-12-mockup.png) ![built](design-check/CGNZ96-MCK-12-built.png)
![diff](design-check/CGNZ96-MCK-12-diff.png)
Measured: 14.9% of pixels differ, 46 differences
Differences left:
- Shell items (left rail, topbar user block, "Workspace", breadcrumb "/", "Home", "Account", "Sign out", "Need help?" footer line, mobile drawer and its open/close buttons, "Record a time entry" nav label, shell heading box positions): the approved site shell mockup decides the shell; it disagrees with CGNZ96-MCK-12 on those parts.
- `ui-monospace` reported as not loaded: it is a system font stack, as in the mockup; there is no web font to load.
- Sample data: the mockup's user "Dana Whitfield / Reader" and the shown date, hours and note; the screen shows the real data.
- Vertical offsets below the note field of about 12px and a few heights (the note box is 5 rows high, the mockup's textarea is 112px plus padding): MUI's multi-line field sizing; the layout, order and copy match.

## CGNZ96-MCK-13 · Record time entry, saved confirmation (POST stubbed 201, 1440)
![mockup](design-check/CGNZ96-MCK-13-mockup.png) ![built](design-check/CGNZ96-MCK-13-built.png)
![diff](design-check/CGNZ96-MCK-13-diff.png)
Measured: 7.0% of pixels differ, 49 differences
Differences left:
- Shell items (left rail, topbar user block, "Workspace", breadcrumb "/", "Home", "Account", "Sign out", "Need help?" footer line, mobile drawer and its open/close buttons, "Record a time entry" nav label, shell heading box positions): the approved site shell mockup decides the shell; it disagrees with CGNZ96-MCK-13 on those parts.
- `ui-monospace` reported as not loaded: it is a system font stack, as in the mockup; there is no web font to load.
- Sample data: the mockup's user "Dana Whitfield / Reader" and the shown date, hours and note; the screen shows the real data.
- Vertical offsets below the note field of about 12px and a few heights (the note box is 5 rows high, the mockup's textarea is 112px plus padding): MUI's multi-line field sizing; the layout, order and copy match.

## CGNZ96-MCK-14 · Record time entry, saved confirmation (390)
![mockup](design-check/CGNZ96-MCK-14-mockup.png) ![built](design-check/CGNZ96-MCK-14-built.png)
![diff](design-check/CGNZ96-MCK-14-diff.png)
Measured: 14.8% of pixels differ, 48 differences
Differences left:
- Shell items (left rail, topbar user block, "Workspace", breadcrumb "/", "Home", "Account", "Sign out", "Need help?" footer line, mobile drawer and its open/close buttons, "Record a time entry" nav label, shell heading box positions): the approved site shell mockup decides the shell; it disagrees with CGNZ96-MCK-14 on those parts.
- `ui-monospace` reported as not loaded: it is a system font stack, as in the mockup; there is no web font to load.
- Sample data: the mockup's user "Dana Whitfield / Reader" and the shown date, hours and note; the screen shows the real data.
- Vertical offsets below the note field of about 12px and a few heights (the note box is 5 rows high, the mockup's textarea is 112px plus padding): MUI's multi-line field sizing; the layout, order and copy match.
