## Why

Users who record time entries need to look back at them. A user sees their own entries, newest first, in a sortable table and a chart of total hours per day that marks public holidays. An Admin can review everyone's entries and lock a week so that its entries stop changing.

## What changes

- A sortable table of the user's own entries, newest first, with locked-week entries marked.
- A chart of total hours per day, read from a database view, with public holidays of the user's country marked (Holidays service, holidays.v3).
- An Admin-only control labelled "Everyone's entries" that switches the table and chart to all users; the server refuses a Reader.
- An Admin-only lock of a week (Monday to Sunday) through a stored procedure; locked weeks are kept indefinitely and cannot be unlocked.

## Out of scope

Deleting entries, unlocking a week, a per-day hours limit, roles beyond Admin and Reader.
