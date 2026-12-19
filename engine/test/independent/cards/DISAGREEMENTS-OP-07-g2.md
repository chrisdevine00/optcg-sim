# OP-07 independent tests, group 2: disagreements

Started: Fri Dec 18 19:10:17 EST 2026
Ended: Fri Dec 18 19:23:56 EST 2026

No disagreements. Every test passes against the scripts as written; no `it.fails` was needed.

Notes on readings the tests assume (not disagreements):
- OP07-039 Edward Weevil: the engine asks for one end (top or bottom) for all three looked-at cards, then their order; the test asserts on reachable deck outcomes only and does not assert that a split between top and bottom is impossible.
- OP07-036: with exactly one active Character of cost 3 or more, the engine rests it without a question after "you may" is accepted; the tests accept either encoding.
- OP07-041: a second card named like the OP17-046 Gloriosa was not probed (name exclusion ambiguity).
