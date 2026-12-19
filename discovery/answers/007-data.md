# Answer 7: Data and integrations

**Question.** Data and integrations: we propose the product keeps three things in its SQL Server database: time entries (user, date, hours, note, created time), a view giving total hours per day (per user and across all users), and locked weeks (week start Monday, who locked it, when). The note is tidied by the database on every save path, and locking is done by a stored procedure. Is that the complete data the product owns, and how long must entries be kept?

**Answer.** Yes, that is the complete data. Entries and locked weeks are kept indefinitely, with no deletion in this scope. Users and roles are not stored by the product, they come from the sign-in token.

**Answered by.** the autopilot policy (no person read it)

## Facts

- data.store: SQL Server
- data.entities: time entries, locked weeks
- data.view: total hours per day
- data.retention: kept indefinitely, no deletion
- data.users_stored: no, from sign-in token

## Statements it records

- Time entries and locked weeks are stored in the product's SQL Server database.
- Total hours per day are read from a database view.
- Entries are kept indefinitely; the product offers no deletion.
