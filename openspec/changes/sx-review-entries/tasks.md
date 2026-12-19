## 1. Data model

- [ ] 1.1 Define the LockedWeek entity and regenerate schema.sql
- [ ] 1.2 Add the daily totals views and the lock_week stored procedure to objects.sql
- [ ] 1.3 Add the trigger that refuses entry inserts and updates in a locked week

## 2. Backend

- [ ] 2.1 Add the entries list endpoint with sorting, paging and the Admin-only everyone scope
- [ ] 2.2 Add the daily totals endpoint reading the view
- [ ] 2.3 Add the lock-week endpoint calling the stored procedure, Admin only
- [ ] 2.4 Add the Holidays client and read the country claim with a configured default

## 3. Frontend

- [ ] 3.1 Build the Review page with the sortable table and locked marks
- [ ] 3.2 Build the chart with holiday marks and the no-marks fallback
- [ ] 3.3 Add the Everyone's entries control for Admin only

## 4. Tests

- [ ] 4.1 Add Admin and Reader sign-in tests, repository tests and frontend tests
