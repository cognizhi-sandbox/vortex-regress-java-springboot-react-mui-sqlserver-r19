# Answer 3: Scope: in and out

**Question.** Please confirm the scope. In: (1) Record a time entry, with the Date, Hours and Note form, browser and server validation, note tidying in the database, a Notification call on save, health, a saved-entries metric and a log line per save; (2) Review entries, with the sortable own-entries table, the per-day chart from a database view, the Admin-only Everyone's entries switch, public holidays from the Holidays service, and week locking by a stored procedure. Out: an unlock of a locked week, approvers or auditors, editing or deleting entries beyond what is stated, and managing users or roles. Is that right, and is anything missing or to be left out?

**Answer.** Confirmed as stated: exactly two capabilities, built in order (Record a time entry, then Review entries), each kept whole. Out of scope: unlocking a week, other roles, user and role management, and any entry editing or deletion beyond the lock rule.

**Answered by.** the autopilot policy (no person read it)

## Facts

- scope.capabilities: record-time-entry, review-entries
- scope.out: unlock week, other roles, user management
- capabilities.order: record-time-entry then review-entries

## Statements it records

- The product delivers exactly two capabilities, in order: Record a time entry, then Review entries.
- Unlocking a locked week is out of scope.
- Roles beyond Admin and Reader, and user or role management, are out of scope.
