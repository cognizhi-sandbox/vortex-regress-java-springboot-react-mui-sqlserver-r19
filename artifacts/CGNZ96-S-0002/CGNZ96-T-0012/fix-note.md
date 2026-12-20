# Fix note CGNZ96-T-0012
Root cause: the tests of record-time-entry covered only the validation blocks and the save path, so most of RecordTimeEntryPage.tsx (empty-form copy and attributes, counter, error summary and focus links, saved confirmation, Saving state, rules list on wide and narrow screens) and entries.ts (messages, request shape) had mutants no test noticed.
Fix: tests only. New `frontend/src/pages/RecordTimeEntryPage.states.test.tsx` (11 tests) and more cases in `frontend/src/lib/entries.test.ts`. No source, config or locked test changed. The Stryker run itself was not repeated here; Sprint QA measures the score.
CODE-REVIEW: self-review — test-only change, sub-agent not warranted; no findings
