# record-time-entry Specification

## Purpose

TBD - created by archiving change cgnz96-i-0002-record-a-time-entry. Update Purpose after archive.

## Requirements

### Requirement: Time entry storage

ID: CGNZ96-R-0001
Recovered from: IV-5d5b53e8-43ccc02b-001
The product SHALL store time entries (user, date, hours, note, created time) in its SQL Server database and keep them indefinitely with no deletion.

#### Scenario: Entry saved

ID: CGNZ96-R-0001.01

- **GIVEN** a signed-in user saves an entry
- **WHEN** the entry is read back
- **THEN** it holds user, date, hours, note and created time

#### Scenario: No deletion

ID: CGNZ96-R-0001.02

- **GIVEN** the product's API
- **WHEN** its endpoints are listed
- **THEN** none deletes an entry

### Requirement: Save response time

ID: CGNZ96-R-0003
Recovered from: IV-5d5b53e8-483bc581-001
Saving an entry SHALL answer within one second.

#### Scenario: Normal save

ID: CGNZ96-R-0003.01

- **GIVEN** a valid entry
- **WHEN** Save is pressed
- **THEN** the response arrives within 1 second

### Requirement: Health, metric and log

ID: CGNZ96-R-0004
Recovered from: IV-5d5b53e8-483bc581-002
The application SHALL report its health, expose a counter of saved entries as a metric Prometheus can read, and write one log line for each save.

#### Scenario: Counter increments

ID: CGNZ96-R-0004.01

- **GIVEN** the counter at N
- **WHEN** an entry is saved
- **THEN** /actuator/prometheus shows N+1

#### Scenario: Log line

ID: CGNZ96-R-0004.02

- **GIVEN** a valid entry
- **WHEN** it is saved
- **THEN** exactly one log line records the save

#### Scenario: Health

ID: CGNZ96-R-0004.03

- **GIVEN** the application is running
- **WHEN** the health endpoint is read
- **THEN** it reports UP

### Requirement: Server-side validation

ID: CGNZ96-R-0013
Recovered from: IV-5d5b53e8-c25177b2-001
The server SHALL apply the same validation (hours more than 0 and at most 24, date not in the future) and reject entries that break it.

#### Scenario: Hours out of range

ID: CGNZ96-R-0013.01

- **GIVEN** a request with hours 0 or 24.5
- **WHEN** it is sent directly to the API
- **THEN** it is rejected with a problem-details error and nothing is stored

#### Scenario: Future date

ID: CGNZ96-R-0013.02

- **GIVEN** a request dated tomorrow
- **WHEN** it is sent to the API
- **THEN** it is rejected and nothing is stored

#### Scenario: Boundary

ID: CGNZ96-R-0013.03

- **GIVEN** hours 24 and today's date
- **WHEN** it is sent
- **THEN** it is accepted

### Requirement: Several entries per day

ID: CGNZ96-R-0014
Recovered from: IV-5d5b53e8-c25177b2-002
The system SHALL allow several entries per user per date, with no limit on total hours per user per day beyond 24 hours per entry.

#### Scenario: Two entries same date

ID: CGNZ96-R-0014.01

- **GIVEN** a user with a 24-hour entry on a date
- **WHEN** the user saves another 24-hour entry that date
- **THEN** both are stored

### Requirement: Entry form

ID: CGNZ96-R-0017
Recovered from: IV-5d5b53e8-cef1365f-001
A signed-in user (Reader or Admin) SHALL be able to record a time entry with a form whose fields are labelled Date, Hours and Note, submitted with a Save button.

#### Scenario: Reader saves

ID: CGNZ96-R-0017.01

- **GIVEN** a signed-in Reader
- **WHEN** they fill Date, Hours and Note and press Save
- **THEN** the entry is stored

#### Scenario: Admin saves

ID: CGNZ96-R-0017.02

- **GIVEN** a signed-in Admin
- **WHEN** they fill the form and press Save
- **THEN** the entry is stored

#### Scenario: Not signed in

ID: CGNZ96-R-0017.03

- **GIVEN** no sign-in
- **WHEN** the save endpoint is called
- **THEN** it answers 401

### Requirement: Browser-side validation

ID: CGNZ96-R-0018
Recovered from: IV-5d5b53e8-cef1365f-002
The entry form SHALL check in the browser, before sending, that Hours is more than 0 and at most 24 and that Date is not in the future.

#### Scenario: Invalid hours

ID: CGNZ96-R-0018.01

- **GIVEN** the form with Hours 25
- **WHEN** Save is pressed
- **THEN** an error shows and no request is sent

#### Scenario: Future date

ID: CGNZ96-R-0018.02

- **GIVEN** the form with a future Date
- **WHEN** Save is pressed
- **THEN** an error shows and no request is sent

### Requirement: Note optional and bounded

ID: CGNZ96-R-0019
Recovered from: IV-5d5b53e8-cef1365f-003
The Note SHALL be optional and at most 500 characters.

#### Scenario: No note

ID: CGNZ96-R-0019.01

- **GIVEN** a valid entry with an empty Note
- **WHEN** it is saved
- **THEN** it is accepted

#### Scenario: Note too long

ID: CGNZ96-R-0019.02

- **GIVEN** a Note of 501 characters
- **WHEN** it is saved
- **THEN** it is rejected

#### Scenario: Note at limit

ID: CGNZ96-R-0019.03

- **GIVEN** a Note of 500 characters
- **WHEN** it is saved
- **THEN** it is accepted

### Requirement: Note tidied by the database

ID: CGNZ96-R-0020
Recovered from: IV-5d5b53e8-cef1365f-004
The database SHALL trim spaces at both ends of the note and collapse runs of spaces to one as it is stored, so every way of saving an entry stores the note the same way.

#### Scenario: Spaces tidied

ID: CGNZ96-R-0020.01

- **GIVEN** a Note of " a b "
- **WHEN** it is saved
- **THEN** "a b" is stored

#### Scenario: Direct insert

ID: CGNZ96-R-0020.02

- **GIVEN** a row inserted directly in the database
- **WHEN** it is stored
- **THEN** its note is tidied the same way

### Requirement: Notification on save

ID: CGNZ96-R-0021
Recovered from: IV-5d5b53e8-cef1365f-005
When an entry is saved, the application SHALL call the Notification service (notification.v1, POST /v1/notifications) through its published contract.

#### Scenario: Notification sent

ID: CGNZ96-R-0021.01

- **GIVEN** a valid entry
- **WHEN** it is saved
- **THEN** one POST /v1/notifications request is made to the Notification service

### Requirement: Notification failure tolerated

ID: CGNZ96-R-0022
Recovered from: IV-5d5b53e8-cef1365f-006
If the Notification call fails, the entry SHALL still be saved, the failure SHALL be logged and the user SHALL NOT be blocked.

#### Scenario: Notification down

ID: CGNZ96-R-0022.01

- **GIVEN** the Notification service answers 500 or times out
- **WHEN** a valid entry is saved
- **THEN** the entry is stored, the failure is logged and the user receives a success response
