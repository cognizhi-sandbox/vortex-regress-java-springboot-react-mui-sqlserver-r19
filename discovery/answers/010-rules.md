# Answer 10: Rules and policies

**Question.** Rules and policies: please confirm the business rules. Hours more than 0 and at most 24 per entry; date not in the future; note at most 500 characters; weeks run Monday to Sunday; once a week is locked no entry dated in it can be added or changed, and the lock cannot be undone. Should there also be a limit on total hours per user per day (for example 24)?

**Answer.** Confirmed as listed. No per-day total limit beyond 24 hours per entry; the lock applies to everyone including Admins, and only an Admin can lock a week.

**Answered by.** the autopilot policy (no person read it)

## Facts

- rule.hours.range: more than 0, at most 24 per entry
- rule.daily_total_limit: none
- rule.week.start: Monday
- rule.lock.applies_to: everyone including Admins
- rule.lock.who: Admin only

## Statements it records

- A week is locked only by an Admin, and a locked week stays locked.
- No entry dated in a locked week can be added or changed by anyone, including Admins.
- There is no limit on a user's total hours per day beyond 24 hours per entry.
