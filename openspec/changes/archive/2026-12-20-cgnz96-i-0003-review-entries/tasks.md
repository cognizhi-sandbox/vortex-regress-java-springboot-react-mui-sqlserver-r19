## 1. Data model

- [x] 1.1 Define the LockedWeek entity and regenerate schema.sql (CGNZ96-T-0015; Locked weeks storage)
- [x] 1.2 Add the daily totals views and the lock_week stored procedure to objects.sql (CGNZ96-T-0015; Own entries table, Daily totals chart)
- [x] 1.3 Add the trigger that refuses entry inserts and updates in a locked week (CGNZ96-T-0015; Locked week is final)

## 2. Backend

- [x] 2.1 Add the entries list endpoint with sorting, paging and the Admin-only everyone scope (CGNZ96-T-0015; Own entries table, Everyone's entries for Admin, Reader cannot see others' entries)
- [x] 2.2 Add the daily totals endpoint reading the view (CGNZ96-T-0015; Daily totals chart)
- [x] 2.3 Add the lock-week endpoint calling the stored procedure, Admin only (CGNZ96-T-0015; Admin locks a week)
- [x] 2.4 Add the Holidays client and read the country claim with a configured default (CGNZ96-T-0015; Country from the sign-in token, Holiday marks on the chart, Holidays service unavailable)

## 3. Frontend

- [x] 3.1 Build the Review page with the sortable table and locked marks (CGNZ96-T-0015; Locked entries visible and marked)
- [x] 3.2 Build the chart with holiday marks and the no-marks fallback (CGNZ96-T-0015; Holiday marks on the chart)
- [x] 3.3 Add the Everyone's entries control for Admin only (CGNZ96-T-0015; Everyone's entries for Admin)

## 4. Tests

- [x] 4.1 Add Admin and Reader sign-in tests, repository tests and frontend tests (CGNZ96-T-0015; Reader cannot see others' entries, Locked week is final)
