# OP-05 independent tests, group 2: disagreements with the engine

Start: Fri Dec 18 21:56:04 EST 2026
End: Fri Dec 18 22:17:15 EST 2026

Cards: OP05-028 029 030 031 032 033 034 036 037 039 041 042 043 045 046 047 048 049 050 051 054 055 056 057.

No disagreements. Every test passes as a plain `it`; no `it.fails` was needed.

Notes on readings (not disagreements):
- OP05-028 / OP05-033 / OP05-034 / OP05-045: the activation is the choice to pay ("You may" cost), so there is no separate yes/no to decline after activating; the tests do not assert a decline path there.
- OP05-032 Pica: a replacement that would rest an already-rested Character is not offered (cannot be done in full), so the Q&A case of a simultaneous K.O. is only covered with an active cost-3 Character.
- OP05-047 Hawkins: the Q&A (no +1000 with 4 or more cards in hand) is tested as written; the engine agrees.
