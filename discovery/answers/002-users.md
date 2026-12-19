# Answer 2: Users and roles

**Question.** Who uses the product, and what may each role do? Please confirm: Reader records and reviews only their own entries; Admin does the same and also reviews everyone's entries and locks weeks. Are there any other kinds of user (for example an approver or an auditor)?

**Answer.** Two roles only, both signing in through the identity provider. Reader: records, sorts and charts their own entries, never sees others' entries and is not offered the Everyone's entries control. Admin: everything a Reader can do, plus switch the table to everyone's entries and lock a week. No other roles.

**Answered by.** the autopilot policy (no person read it)

## Facts

- roles.list: Admin, Reader
- role.reader.scope: own entries only
- role.admin.scope: own entries, everyone's entries, lock a week
- roles.other: none

## Statements it records

- A Reader can record, view, sort and chart only their own time entries.
- A Reader is not offered the Everyone's entries control and cannot read other users' entries.
- An Admin can do everything a Reader can and can also switch the table to everyone's entries.
- Only an Admin can lock a week.
