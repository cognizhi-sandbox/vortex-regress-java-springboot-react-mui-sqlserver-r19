## Why

People need to record the hours they worked on a date, with a short note. The owner wants a signed-in user (Reader or Admin) to fill a form with Date, Hours and Note and press Save. Entries are checked in the browser and again on the server, tidied by the database, announced to the Notification service, and saved fast.

## What changes

- A time entry form (Date, Hours, Note, Save) for any signed-in user.
- Server-side validation identical to the browser's: hours more than 0 and at most 24, date not in the future, note optional and at most 500 characters.
- A SQL Server table of time entries, kept indefinitely with no deletion; the database trims and collapses spaces in the note on every save path.
- A call to Notification (notification.v1, POST /v1/notifications) after each save; a failed call is logged and never blocks the user.
- Health, a saved-entries Prometheus counter and one log line per save; saving answers within one second.

## Out of scope

Listing, charting, week locking and holidays belong to the review capability.
