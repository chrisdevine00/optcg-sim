# OP-01 independent tests, group 1: disagreements

Started: Sat Dec 19 17:35:03 EST 2026
Ended: Sat Dec 19 17:51:19 EST 2026

No disagreements. All 20 cards (OP01-001, 002, 003, 031, 060, 061, 062, 091, 004, 005, 006, 007, 008,
009, 011, 013, 014, 015, 017, 019) behave as the card text, the rules and the Q&A say.

Notes (not disagreements):
- Q&A numbers in the ledger are offset from the question text in a few places (the text file puts
  some questions under a neighbouring card); the tests cite the question by its substance:
  OP01-001 Q1, OP01-004 Q4-Q6, OP01-014 Q8-Q9, OP01-061 Q43 (DON!! x1 lost with the K.O.),
  OP01-062 Q44-Q47.
- OP01-014 (Q8, no playable red card in hand): the engine still shows an empty "up to 1" choose
  that is finished with `done`; the test accepts that (same as other sets' independent tests).
- Scenery events: several common Events (OP01-086, ST01-014, ST03-016, ST05-016) are "not automated
  yet" on this branch, so the Event tests use EB04-040, OP17-076, OP02-067 and OP03-056 instead.
- OP01-061 Q43 is tested with OP02-076 (DON!! -1 K.O.) paid from the DON!! given to the Leader.
