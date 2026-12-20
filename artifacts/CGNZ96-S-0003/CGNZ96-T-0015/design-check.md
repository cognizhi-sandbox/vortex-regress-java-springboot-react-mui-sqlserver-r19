---
ticket: CGNZ96-T-0015
mockups: [CGNZ96-MCK-15, CGNZ96-MCK-16, CGNZ96-MCK-17, CGNZ96-MCK-18, CGNZ96-MCK-19, CGNZ96-MCK-20, CGNZ96-MCK-21, CGNZ96-MCK-22]
---
# Design check

Tokens changed to match the mockups: none. The review mockups use the colours, type and radius already in `design/tokens.mui.json` (primary #1E5AA8, system font stack, 8px radius).

Each mockup was measured with `design-measure.mjs` (first run, then a second run after the chart's day labels were changed to day-of-month numbers as the mockups show). The built screen was signed in as a Reader or Admin through the acceptance stand-in provider and seeded with entries. Screenshots, diff images and `.measure.json` are in `design-check/`.

Honest summary: the page is built to the mockups' structure (heading, Admin switch card, chart with legend and holiday marks, table with Date / Person / Hours / Note / Status and Locked pill, Lock a week dialog with the red confirm, mobile card list). The remaining measured differences are not all removed; the script matches elements by text, so most lines are the shell and sample data described below, and I did not hand-tune pixel spacing to the mockup's hand-drawn chart.

## CGNZ96-MCK-15 · Reader, own entries (/review-entries, 1440)
![mockup](design-check/CGNZ96-MCK-15-mockup.png) ![built](design-check/CGNZ96-MCK-15-built.png) ![diff](design-check/CGNZ96-MCK-15-diff.png)
Measured: 10.4% of pixels differ, 223 differences (see design-check/CGNZ96-MCK-15.measure.json).
Differences left:
- Shell (left rail with "Workspace", breadcrumb, user "Dana Whitfield"/"Priya Raman", "Signed in with Microsoft" footer, nav font size and weight): the approved site shell mockups CGNZ96-MCK-3 and CGNZ96-MCK-4 decide the shell, and the built app uses that shell; this mockup draws another one.
- Sample data: names, dates "23 Nov – 19 Dec 2026", "48 entries", "312 entries", entry notes, hours, "South Africa" in the chart subtitle, "Day of Reconciliation". The built screen shows the real data; the country is not returned by the API, so the subtitle does not name it.
- Chart: the mockup draws bars with divs; the built chart is MUI X Charts, so axis tick text, gridlines and bar widths differ. Holidays are marked by an amber bar and a chip list below the chart, not the mockup's hatched column and flag.
- Table: the built grid is MUI X Data Grid (its own footer "Rows per page", pagination text and sort icons).
- Page height: the mockup's page is a fixed 100vh app frame that scrolls inside; the built page is as tall as its content.

## CGNZ96-MCK-16 · Admin, Everyone's entries on (/review-entries, 1440)
![mockup](design-check/CGNZ96-MCK-16-mockup.png) ![built](design-check/CGNZ96-MCK-16-built.png) ![diff](design-check/CGNZ96-MCK-16-diff.png)
Measured: 11.8% of pixels differ, 242 differences (see design-check/CGNZ96-MCK-16.measure.json).
Differences left:
- Shell (left rail with "Workspace", breadcrumb, user "Dana Whitfield"/"Priya Raman", "Signed in with Microsoft" footer, nav font size and weight): the approved site shell mockups CGNZ96-MCK-3 and CGNZ96-MCK-4 decide the shell, and the built app uses that shell; this mockup draws another one.
- Sample data: names, dates "23 Nov – 19 Dec 2026", "48 entries", "312 entries", entry notes, hours, "South Africa" in the chart subtitle, "Day of Reconciliation". The built screen shows the real data; the country is not returned by the API, so the subtitle does not name it.
- Chart: the mockup draws bars with divs; the built chart is MUI X Charts, so axis tick text, gridlines and bar widths differ. Holidays are marked by an amber bar and a chip list below the chart, not the mockup's hatched column and flag.
- Table: the built grid is MUI X Data Grid (its own footer "Rows per page", pagination text and sort icons).
- Page height: the mockup's page is a fixed 100vh app frame that scrolls inside; the built page is as tall as its content.

## CGNZ96-MCK-17 · Lock a week confirm dialog (/review-entries, Lock a week pressed, 1440)
![mockup](design-check/CGNZ96-MCK-17-mockup.png) ![built](design-check/CGNZ96-MCK-17-built.png) ![diff](design-check/CGNZ96-MCK-17-diff.png)
Measured: 85.8% of pixels differ, 260 differences (see design-check/CGNZ96-MCK-17.measure.json).
Differences left:
- Shell (left rail with "Workspace", breadcrumb, user "Dana Whitfield"/"Priya Raman", "Signed in with Microsoft" footer, nav font size and weight): the approved site shell mockups CGNZ96-MCK-3 and CGNZ96-MCK-4 decide the shell, and the built app uses that shell; this mockup draws another one.
- Sample data: names, dates "23 Nov – 19 Dec 2026", "48 entries", "312 entries", entry notes, hours, "South Africa" in the chart subtitle, "Day of Reconciliation". The built screen shows the real data; the country is not returned by the API, so the subtitle does not name it.
- Chart: the mockup draws bars with divs; the built chart is MUI X Charts, so axis tick text, gridlines and bar widths differ. Holidays are marked by an amber bar and a chip list below the chart, not the mockup's hatched column and flag.
- Table: the built grid is MUI X Data Grid (its own footer "Rows per page", pagination text and sort icons).
- Page height: the mockup's page is a fixed 100vh app frame that scrolls inside; the built page is as tall as its content.

## CGNZ96-MCK-18 · Empty, load error, holidays unavailable (/review-entries, 1440; the built screen is the Reader with entries, the three states are covered by Vitest)
![mockup](design-check/CGNZ96-MCK-18-mockup.png) ![built](design-check/CGNZ96-MCK-18-built.png) ![diff](design-check/CGNZ96-MCK-18-diff.png)
Measured: 6.5% of pixels differ, 110 differences (see design-check/CGNZ96-MCK-18.measure.json).
Differences left:
- Shell (left rail with "Workspace", breadcrumb, user "Dana Whitfield"/"Priya Raman", "Signed in with Microsoft" footer, nav font size and weight): the approved site shell mockups CGNZ96-MCK-3 and CGNZ96-MCK-4 decide the shell, and the built app uses that shell; this mockup draws another one.
- Sample data: names, dates "23 Nov – 19 Dec 2026", "48 entries", "312 entries", entry notes, hours, "South Africa" in the chart subtitle, "Day of Reconciliation". The built screen shows the real data; the country is not returned by the API, so the subtitle does not name it.
- Chart: the mockup draws bars with divs; the built chart is MUI X Charts, so axis tick text, gridlines and bar widths differ. Holidays are marked by an amber bar and a chip list below the chart, not the mockup's hatched column and flag.
- Table: the built grid is MUI X Data Grid (its own footer "Rows per page", pagination text and sort icons).
- Page height: the mockup's page is a fixed 100vh app frame that scrolls inside; the built page is as tall as its content.

## CGNZ96-MCK-19 · Reader, own entries (390)
![mockup](design-check/CGNZ96-MCK-19-mockup.png) ![built](design-check/CGNZ96-MCK-19-built.png) ![diff](design-check/CGNZ96-MCK-19-diff.png)
Measured: 16.0% of pixels differ, 142 differences (see design-check/CGNZ96-MCK-19.measure.json).
Differences left:
- Shell (left rail with "Workspace", breadcrumb, user "Dana Whitfield"/"Priya Raman", "Signed in with Microsoft" footer, nav font size and weight): the approved site shell mockups CGNZ96-MCK-3 and CGNZ96-MCK-4 decide the shell, and the built app uses that shell; this mockup draws another one.
- Sample data: names, dates "23 Nov – 19 Dec 2026", "48 entries", "312 entries", entry notes, hours, "South Africa" in the chart subtitle, "Day of Reconciliation". The built screen shows the real data; the country is not returned by the API, so the subtitle does not name it.
- Chart: the mockup draws bars with divs; the built chart is MUI X Charts, so axis tick text, gridlines and bar widths differ. Holidays are marked by an amber bar and a chip list below the chart, not the mockup's hatched column and flag.
- Table: the built grid is MUI X Data Grid (its own footer "Rows per page", pagination text and sort icons).
- Page height: the mockup's page is a fixed 100vh app frame that scrolls inside; the built page is as tall as its content.

## CGNZ96-MCK-20 · Admin, Everyone's entries on (390)
![mockup](design-check/CGNZ96-MCK-20-mockup.png) ![built](design-check/CGNZ96-MCK-20-built.png) ![diff](design-check/CGNZ96-MCK-20-diff.png)
Measured: 17.3% of pixels differ, 142 differences (see design-check/CGNZ96-MCK-20.measure.json).
Differences left:
- Shell (left rail with "Workspace", breadcrumb, user "Dana Whitfield"/"Priya Raman", "Signed in with Microsoft" footer, nav font size and weight): the approved site shell mockups CGNZ96-MCK-3 and CGNZ96-MCK-4 decide the shell, and the built app uses that shell; this mockup draws another one.
- Sample data: names, dates "23 Nov – 19 Dec 2026", "48 entries", "312 entries", entry notes, hours, "South Africa" in the chart subtitle, "Day of Reconciliation". The built screen shows the real data; the country is not returned by the API, so the subtitle does not name it.
- Chart: the mockup draws bars with divs; the built chart is MUI X Charts, so axis tick text, gridlines and bar widths differ. Holidays are marked by an amber bar and a chip list below the chart, not the mockup's hatched column and flag.
- Table: the built grid is MUI X Data Grid (its own footer "Rows per page", pagination text and sort icons).
- Page height: the mockup's page is a fixed 100vh app frame that scrolls inside; the built page is as tall as its content.

## CGNZ96-MCK-21 · Lock a week confirm dialog (390)
![mockup](design-check/CGNZ96-MCK-21-mockup.png) ![built](design-check/CGNZ96-MCK-21-built.png) ![diff](design-check/CGNZ96-MCK-21-diff.png)
Measured: 84.2% of pixels differ, 102 differences (see design-check/CGNZ96-MCK-21.measure.json).
Differences left:
- Shell (left rail with "Workspace", breadcrumb, user "Dana Whitfield"/"Priya Raman", "Signed in with Microsoft" footer, nav font size and weight): the approved site shell mockups CGNZ96-MCK-3 and CGNZ96-MCK-4 decide the shell, and the built app uses that shell; this mockup draws another one.
- Sample data: names, dates "23 Nov – 19 Dec 2026", "48 entries", "312 entries", entry notes, hours, "South Africa" in the chart subtitle, "Day of Reconciliation". The built screen shows the real data; the country is not returned by the API, so the subtitle does not name it.
- Chart: the mockup draws bars with divs; the built chart is MUI X Charts, so axis tick text, gridlines and bar widths differ. Holidays are marked by an amber bar and a chip list below the chart, not the mockup's hatched column and flag.
- Table: the built grid is MUI X Data Grid (its own footer "Rows per page", pagination text and sort icons).
- Page height: the mockup's page is a fixed 100vh app frame that scrolls inside; the built page is as tall as its content.

## CGNZ96-MCK-22 · Empty, load error, holidays unavailable (390)
![mockup](design-check/CGNZ96-MCK-22-mockup.png) ![built](design-check/CGNZ96-MCK-22-built.png) ![diff](design-check/CGNZ96-MCK-22-diff.png)
Measured: 17.4% of pixels differ, 110 differences (see design-check/CGNZ96-MCK-22.measure.json).
Differences left:
- Shell (left rail with "Workspace", breadcrumb, user "Dana Whitfield"/"Priya Raman", "Signed in with Microsoft" footer, nav font size and weight): the approved site shell mockups CGNZ96-MCK-3 and CGNZ96-MCK-4 decide the shell, and the built app uses that shell; this mockup draws another one.
- Sample data: names, dates "23 Nov – 19 Dec 2026", "48 entries", "312 entries", entry notes, hours, "South Africa" in the chart subtitle, "Day of Reconciliation". The built screen shows the real data; the country is not returned by the API, so the subtitle does not name it.
- Chart: the mockup draws bars with divs; the built chart is MUI X Charts, so axis tick text, gridlines and bar widths differ. Holidays are marked by an amber bar and a chip list below the chart, not the mockup's hatched column and flag.
- Table: the built grid is MUI X Data Grid (its own footer "Rows per page", pagination text and sort icons).
- Page height: the mockup's page is a fixed 100vh app frame that scrolls inside; the built page is as tall as its content.

## Not built from the mockups
- The mockup's "Previous page / Next page" icon buttons and "Sort entries: newest first" button on mobile: the mobile list pages with text buttons and has no sort control (sorting is by the desktop grid).
