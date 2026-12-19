# Time entries (stack regression)

_PRD v5 · approved 2026-12-19 · by regress-stack-greenfield-179770616241606-lead@example.test. Published from the Design Workbench — edit it there, not here._

## Summary

Time entries lets signed-in people record the hours they worked on a date, with a short note, and review them in a sortable table and a per-day chart. A Reader works with their own entries only. An Admin also reviews everyone's entries and can lock a week so that its entries can no longer be added or changed. It is built as exactly two features after the site shell, in this order: Record a time entry, then Review entries. Each is kept whole.

## Context

A new product. There is no existing system; the discovery interview with the Business Owner is the only input. The product keeps time entries and locked weeks in its SQL Server database. Users and roles are not stored; they come from the Microsoft Entra ID sign-in token (OpenID Connect, roles Admin and Reader in the roles claim). The product talks to two outside systems through their published contracts: Notification (`notification.v1`, called on each saved entry) and Holidays (`holidays.v3`, read for the chart). The user base is tens to low hundreds of users, with no availability target beyond business hours.

## Goals

- A signed-in user saves an entry (Date, Hours, Note, Save) and the save answers within one second.
- Hours must be more than 0 and at most 24, and the date cannot be in the future; the browser and the server check the same rules. The note is optional, at most 500 characters, and tidied by the database on every save path. Several entries per user per date are allowed.
- Each saved entry is announced to the Notification service (`notification.v1`, POST /v1/notifications); a failed call is logged and never blocks the user.
- The application reports health, exposes a saved-entries counter for Prometheus and writes one log line per save.
- A user sees their own entries, newest first, in a sortable table, and a chart of total hours per day whose totals come from a database view.
- An Admin can switch the table and chart to everyone's entries with a control labelled Everyone's entries; a Reader is not offered it and the server refuses a Reader.
- The chart marks the public holidays of the user's country from the Holidays service (`holidays.v3`, GET /api/v3/PublicHolidays/{year}/{countryCode}); the country comes from a country claim in the token, with a configured default. If Holidays is unavailable the chart still shows without marks.
- An Admin can lock a week (Monday to Sunday) through a stored procedure the application calls; no entry dated in a locked week can then be added or changed by anyone, including Admins. Locked entries stay visible and are marked locked.
- Every endpoint requires sign-in and enforces the Admin and Reader roles on the server. The web pages meet WCAG 2.2 AA and work with keyboard and screen reader.
- Both features ship in one release.

## Non-goals

- Unlocking a locked week.
- Roles other than Admin and Reader, such as approver or auditor.
- User and role management.
- Editing or deleting entries beyond the lock rule; entries and locked weeks are kept indefinitely.
- A limit on total hours per user per day beyond 24 hours per entry.
- Any outside system other than Notification and Holidays (no payroll or HR system).

## Users

- Reader: records, sorts and charts their own entries. Never sees others' entries.
- Admin: everything a Reader can do, plus switching to everyone's entries and locking a week.

## User journeys

1. Record an entry (Reader or Admin): Landing page, Record time entry form, enter Date, Hours and Note, press Save, confirmation on the form.
2. Review own entries (Reader or Admin): Landing page, Review entries page, read the sortable table and the per-day chart with holiday marks.
3. Review everyone's entries (Admin): Landing page, Review entries page, turn on Everyone's entries, read all users' entries and the all-user totals, turn it off to return to own entries.
4. Lock a week (Admin): Landing page, Review entries page, choose a week and lock it, locked entries show as locked.

## Capability map

- `site-shell`: landing page, global navigation, shared layout and shared empty and error state frames.
- `record-time-entry`: the Date, Hours and Note form with browser and server validation, database note tidying, Notification call on save, health, saved-entries metric and log line per save.
- `review-entries`: sortable own-entries table, per-day chart from a database view, Admin-only Everyone's entries switch, holiday marks from Holidays, and week locking by stored procedure.

## Screens

- Landing page: links to every primary area.
- Record time entry: the form with fields Date, Hours, Note and a Save button, with validation errors.
- Review entries: the sortable entries table, the per-day hours chart with holiday marks, the Everyone's entries control (Admin only) and the week lock action (Admin only).
- Shared empty frame and shared error frame with retry, used by pages.

## Constraints and assumptions

- Stack: Spring Boot backend, React and MUI frontend, SQL Server, Microsoft Entra ID sign-in; a preview uses a stand-in sign-in provider and staging uses Entra ID.
- Built and tested by GitHub Actions and run as a Docker image with Docker Compose; the project owner approves the release.
- Weeks run Monday to Sunday.
- A-1: the user's country comes from a country claim in the sign-in token, with a configured default when absent.
- A-2: entries in a locked week stay viewable; locking is not reversible.
- A-3: the Notification call does not block the save, so the one-second target holds.
- A-4: weeks run Monday to Sunday for the lock rule.

## Open questions

- The manifest lists `record-time-entry` and `review-entries` only; `site-shell` is added by the platform as capability 1 and is shown in the map for that reason.

## Sources

The discovery interview with the Business Owner and the approved specification under `openspec/changes/`.
