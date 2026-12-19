# OP-01 independent tests, group 3: disagreements

Started: Sat Dec 19 17:42:25 EST 2026
Ended: Sat Dec 19 18:07:49 EST 2026

Cards: OP01-046 to OP01-052, OP01-054, OP01-056 to OP01-059, OP01-064, OP01-067 to OP01-073, and the engine-wave
cards OP01-063, OP01-098, OP01-105.

No disagreements: every test passes against the scripts. No `it.fails` tests.

Notes for the lead (not disagreements):

- On `cards/OP-01` the generated script index (`cards/effects/OP-01/index.ts`, `cards/effects/registry.ts`) does not
  list OP01-063, OP01-098 and OP01-105 (nor 001 to 009, 011, 013 to 015, 017, 019, 031, 060 to 062, 091). Run
  `npm run cards:effects-index` before these tests: without it those cards play as vanilla and OP01-031 (the
  [Kouzuki Oden] Leader used by the OP01-046 tests) has no script. The regenerated files are not part of this commit.
- OP01-090 is not scripted on this branch (an unscripted Event cannot be played), so OP01-067 uses OP05-057 and OP06-057
  as the blue Events.
