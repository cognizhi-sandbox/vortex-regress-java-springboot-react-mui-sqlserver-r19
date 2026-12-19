# Answer 5: Record a time entry

**Question.** Record a time entry: a signed-in user (Reader or Admin) fills a form with Date, Hours and Note and presses Save. Browser and server both require hours > 0 and <= 24 and a date not in the future. The database trims the note and collapses runs of spaces on every save path. On save the app calls the Notification service (POST /v1/notifications), answers within 1 second, reports health, counts saved entries as a Prometheus metric and logs one line per save. Is this the complete behaviour of this capability? In particular: is the Note required or optional, does it have a maximum length, may a user save several entries for the same date, and if the Notification call fails should the entry still be saved?

**Answer.** Complete as stated. Note is optional with a maximum of 500 characters; several entries per user per date are allowed; the entry is saved even if the Notification call fails (failure is logged and the user is not blocked), so the 1-second target holds.

**Answered by.** the autopilot policy (no person read it)

## Facts

- entry.fields: Date, Hours, Note
- entry.hours.range: more than 0, at most 24
- entry.date.rule: not in the future
- entry.note.max_length: 500 characters
- entry.note.required: no
- entry.per_date: several entries per user per date allowed
- notification.on_failure: entry still saved, failure logged
- integration.notification: notification.v1 POST /v1/notifications

## Statements it records

- A signed-in user can record an entry with the fields Date, Hours and Note, sent with a Save button.
- Hours must be more than 0 and at most 24, and the date cannot be in the future, checked in the browser and again on the server.
- The database trims spaces at both ends of the note and collapses runs of spaces to one, for every way an entry is saved.
- When an entry is saved, the application calls the Notification service through its published contract; a failed call does not prevent the save.
- Saving an entry answers within one second.
- The application reports its health, exposes a saved-entries counter that Prometheus can read, and writes one log line per save.
