# review-entries Specification

## Purpose

TBD - created by archiving change cgnz96-i-0003-review-entries. Update Purpose after archive.

## Requirements

### Requirement: Locked weeks storage

ID: CGNZ96-R-0002
Recovered from: IV-5d5b53e8-43ccc02b-002
The product SHALL store locked weeks (week start Monday, who locked it, when) in its SQL Server database and keep them indefinitely.

#### Scenario: A locked week is recorded

ID: CGNZ96-R-0002.01

- **GIVEN** an Admin locks the week starting Monday 2026-12-14
- **WHEN** the lock completes
- **THEN** a row holds that Monday, the Admin who locked it and the time

#### Scenario: A locked week is kept

ID: CGNZ96-R-0002.02

- **GIVEN** a week locked long ago
- **WHEN** the product runs later
- **THEN** the locked week is still stored

### Requirement: Own entries table

ID: CGNZ96-R-0005
Recovered from: IV-5d5b53e8-85ef3c07-001
The user SHALL see their own entries, newest first, in a table they can sort.

#### Scenario: Default order

ID: CGNZ96-R-0005.01

- **GIVEN** a user with entries on three dates
- **WHEN** the review page opens
- **THEN** only the user's entries are listed, the latest date first

#### Scenario: Sorting

ID: CGNZ96-R-0005.02

- **GIVEN** the table is shown
- **WHEN** the user sorts by hours
- **THEN** rows are ordered by hours

### Requirement: Daily totals chart

ID: CGNZ96-R-0006
Recovered from: IV-5d5b53e8-85ef3c07-002
The user SHALL see a chart of total hours per day, whose totals come from a database view and not from the page.

#### Scenario: Totals shown

ID: CGNZ96-R-0006.01

- **GIVEN** two entries of 3 and 4 hours on one date
- **WHEN** the chart is shown
- **THEN** that date shows 7 hours, as returned by the database view

### Requirement: Everyone's entries for Admin

ID: CGNZ96-R-0007
Recovered from: IV-5d5b53e8-85ef3c07-003
An Admin SHALL be able to switch the table to everyone's entries with a control labelled Everyone's entries, and in that mode the chart SHALL show totals across all users.

#### Scenario: Admin switches

ID: CGNZ96-R-0007.01

- **GIVEN** a signed-in Admin
- **WHEN** the Admin turns on Everyone's entries
- **THEN** the table lists all users' entries and the chart shows totals across all users

#### Scenario: Admin switches back

ID: CGNZ96-R-0007.02

- **GIVEN** Everyone's entries is on
- **WHEN** the Admin turns it off
- **THEN** only the Admin's own entries and totals are shown

### Requirement: Holiday marks on the chart

ID: CGNZ96-R-0008
Recovered from: IV-5d5b53e8-85ef3c07-004
The chart SHALL mark the public holidays of the user's country, read from the Holidays service (holidays.v3, GET /api/v3/PublicHolidays/{year}/{countryCode}) through its published contract.

#### Scenario: Holiday inside the range

ID: CGNZ96-R-0008.01

- **GIVEN** the Holidays service lists a holiday on a charted date for the user's country
- **WHEN** the chart is shown
- **THEN** that date is marked as a public holiday

### Requirement: Country from the sign-in token

ID: CGNZ96-R-0009
Recovered from: IV-5d5b53e8-85ef3c07-005
The user's country SHALL be read from a country claim in the sign-in token, with a configured default when the claim is absent.

#### Scenario: Claim present

ID: CGNZ96-R-0009.01

- **GIVEN** a token with country claim "NZ"
- **WHEN** holidays are requested
- **THEN** the country code NZ is used

#### Scenario: Claim absent

ID: CGNZ96-R-0009.02

- **GIVEN** a token with no country claim
- **WHEN** holidays are requested
- **THEN** the configured default country is used

### Requirement: Holidays service unavailable

ID: CGNZ96-R-0010
Recovered from: IV-5d5b53e8-85ef3c07-006
If the Holidays service is unavailable, the chart SHALL still be shown without holiday marks.

#### Scenario: Service fails

ID: CGNZ96-R-0010.01

- **GIVEN** the Holidays service times out or answers 503
- **WHEN** the chart is shown
- **THEN** the chart shows hours per day with no holiday marks and no error page

### Requirement: Locked entries visible and marked

ID: CGNZ96-R-0011
Recovered from: IV-5d5b53e8-85ef3c07-007
Entries in a locked week SHALL stay visible and be marked as locked.

#### Scenario: Entry in a locked week

ID: CGNZ96-R-0011.01

- **GIVEN** an entry dated in a locked week
- **WHEN** the table is shown
- **THEN** the entry is listed and marked as locked

### Requirement: Reader cannot see others' entries

ID: CGNZ96-R-0012
Recovered from: IV-5d5b53e8-90e3e6fa-001
A Reader SHALL NOT be offered the Everyone's entries control, and the server SHALL refuse a Reader any request for other users' entries.

#### Scenario: Control hidden

ID: CGNZ96-R-0012.01

- **GIVEN** a signed-in Reader
- **WHEN** the review page opens
- **THEN** no Everyone's entries control is offered

#### Scenario: Server refuses

ID: CGNZ96-R-0012.02

- **GIVEN** a signed-in Reader
- **WHEN** the Reader requests everyone's entries directly
- **THEN** the server answers 403 and returns no entries

### Requirement: Admin locks a week

ID: CGNZ96-R-0015
Recovered from: IV-5d5b53e8-c25177b2-003
An Admin SHALL be able to lock a week (Monday to Sunday) by a stored procedure in the database that the application calls; only an Admin can lock a week.

#### Scenario: Admin locks

ID: CGNZ96-R-0015.01

- **GIVEN** a signed-in Admin
- **WHEN** the Admin locks the week of Monday 2026-12-14
- **THEN** the application calls the stored procedure and the week Monday to Sunday is locked

#### Scenario: Reader refused

ID: CGNZ96-R-0015.02

- **GIVEN** a signed-in Reader
- **WHEN** the Reader asks to lock a week
- **THEN** the server answers 403 and nothing is locked

### Requirement: Locked week is final

ID: CGNZ96-R-0016
Recovered from: IV-5d5b53e8-c25177b2-004
Once a week is locked, no entry dated in that week SHALL be added or changed by anyone including Admins, and the lock SHALL NOT be undoable.

#### Scenario: Add refused

ID: CGNZ96-R-0016.01

- **GIVEN** a locked week
- **WHEN** any user, including an Admin, saves a new entry dated in it
- **THEN** the save is refused and nothing is stored

#### Scenario: Change refused

ID: CGNZ96-R-0016.02

- **GIVEN** an entry in a locked week
- **WHEN** anyone tries to change it
- **THEN** the change is refused

#### Scenario: No unlock

ID: CGNZ96-R-0016.03

- **GIVEN** a locked week
- **WHEN** an Admin looks for a way to unlock it
- **THEN** none is offered
