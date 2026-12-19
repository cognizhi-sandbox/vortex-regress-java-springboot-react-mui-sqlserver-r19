---
ticket: CGNZ96-T-0006
---
# TDD result

## Test cases
- CGNZ96-C-0027 save within 1 s: `TimeEntryControllerTest`
- CGNZ96-C-0028 counter N+1: `TimeEntryServiceTest`
- CGNZ96-C-0029 one log line per save: `TimeEntryServiceTest`
- CGNZ96-C-0030 health UP: `TimeEntryRepositoryTest` (already passing at red)
- CGNZ96-C-0038 form blocks hours 25, C-0039 blocks a future date: `RecordTimeEntryPage.test.tsx`
- CGNZ96-C-0044 direct insert tidied: `TimeEntryRepositoryTest`
- CGNZ96-C-0045 one POST /v1/notifications: `NotificationClientTest` (WireMock)

## Red run
Platform run d112e616-b7dc-4c60-a6be-1badd0798f46 at d0942996: stubs threw `VortexNotImplemented`; C-0027, 28, 29, 38, 39, 45 failed on the stub, C-0044 on an assertion, C-0030 already passed.

## Green run
Platform run e7b54a62-e562-4d07-b3b6-ee4c00c966c8 at c5bd205: all eight cases passed. Its locked acceptance run failed C-0028 (and C-0027, 29, 45 after it) because the spec reads /actuator/prometheus with no token; fixed by making that path public (see summary.md) and re-run green.

Merge gate return 1: CI's locked run failed C-0027/28/29/45 through the key-rotation cascade; fixed in the app (SecurityConfig key refetch), and the whole locked file now passes these cases locally.

## Notes
Local full gate (versions, backend tests, typecheck, lint, Vitest, Prettier, root tests, e2e) exited 0. Locked acceptance tests run locally: C-0027, 28, 29, 30, 44, 45 (api) and C-0038, 39 (browser) pass.
