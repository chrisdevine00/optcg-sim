# OP-03 group 5 independent tests: disagreements

Start: Sat Dec 19 13:34:55 EST 2026
End: Sat Dec 19 13:55:00 EST 2026

Cards: OP03-100 102 104 105 107 108 109 110 112 113 114 115 116 117 118 119 120 121 123 (179 tests).

No disagreements: every test passes, none is kept as `it.fails`.

Notes (not disagreements):
- OP03-100 Kingbaum: with Kingbaum as the only Life card the engine does not offer the [Trigger] at all
  (the Q&A says the cost cannot be paid), and the card goes to the hand when declined.
- After activating a [Trigger] with a "You may" cost (OP03-100, 108, 110, 113, 119), the engine folds the "may" into the
  activate/decline choice and does not ask again; the tests do not assert a second "you may".
