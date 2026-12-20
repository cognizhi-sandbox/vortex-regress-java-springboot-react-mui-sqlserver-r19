# Fix note CGNZ96-T-0011
Root cause: Stryker ran tests in a sandbox copy of `frontend/`; `src/theme.ts` imports `../../design/tokens.mui.json` from the repo root, which is outside the sandbox, so the import failed.
Fix: `"inPlace": true` in `frontend/stryker.config.json` (mutates in place, restores originals).
Files: frontend/stryker.config.json. No regression test: a config change judged on CI (ticket has no linked case); the frontend unit tests still pass.
CODE-REVIEW: self-review — one-line config change, sub-agent not warranted; no findings (only inPlace added, nothing else changed)
