# Answer 8: Other systems

**Question.** Other systems: which other systems does the product send data to or read data from? From the goal we see two: the Notification service (called on each saved entry, POST /v1/notifications) and the Holidays service (read for public holidays, GET /api/v3/PublicHolidays/{year}/{countryCode}). Is there any other system, such as a payroll or HR system?

**Answer.** Only those two: Notification (outbound on save) and Holidays (read for the chart). No payroll, HR or other system.

**Answered by.** the autopilot policy (no person read it)

## Facts

- system.notification: Notification
- system.holidays: Holidays
