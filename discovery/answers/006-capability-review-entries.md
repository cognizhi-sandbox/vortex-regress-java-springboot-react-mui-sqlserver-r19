# Answer 6: Review entries

**Question.** Review entries: the user sees their own entries newest first in a sortable table and a chart of total hours per day (from a database view). An Admin can switch the table to everyone's entries with the control labelled Everyone's entries; a Reader is not offered it. The chart marks public holidays of the user's country from the Holidays service (GET /api/v3/PublicHolidays/{year}/{countryCode}). An Admin can lock a week through a stored procedure the application calls; after that no entry dated in that week can be added or changed. Is this the complete behaviour? Specifically: where does the user's country come from, what does the Admin see on the chart when viewing everyone's entries, may a locked week's entries still be viewed, and which day does a week start on?

**Answer.** Complete as stated. Country comes from a country claim in the sign-in token, with a configured default when absent; the chart always shows the signed-in user's own totals per day, and in Everyone's entries mode it shows totals across all users; locked weeks stay visible and are marked locked; weeks run Monday to Sunday; if the Holidays service is unavailable the chart still shows without holiday marks.

**Answered by.** the autopilot policy (no person read it)

## Facts

- review.table.default_order: newest first
- review.table.sortable: yes
- review.everyone_control.label: Everyone's entries
- review.everyone_control.roles: Admin only
- review.chart.source: database view of total hours per day
- review.chart.admin_everyone_mode: totals across all users
- user.country.source: country claim in sign-in token, configured default when absent
- holidays.on_failure: chart shown without holiday marks
- integration.holidays: holidays.v3 GET /api/v3/PublicHolidays/{year}/{countryCode}
- week.start: Monday
- lock.mechanism: stored procedure called by the application
- lock.locked_week_view: entries stay visible, marked locked
- lock.unlock: not offered

## Statements it records

- A user sees their own entries newest first in a table they can sort.
- A user sees a chart of total hours per day, read from a database view.
- An Admin can switch the table to everyone's entries with a control labelled Everyone's entries; a Reader is not offered it and the server refuses a Reader's request for other users' entries.
- The chart marks the public holidays of the user's country, read from the Holidays service through its published contract; if that service is unavailable the chart still shows without the marks.
- An Admin can lock a week through a stored procedure that the application calls; after that no entry dated in that week can be added or changed, and its entries remain visible.
- Weeks run Monday to Sunday.
