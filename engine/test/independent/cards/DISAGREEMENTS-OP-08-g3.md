# OP-08 independent tests, group 3: disagreements with the engine

Started: Fri Dec 18 18:21:37 EST 2026
Ended: Fri Dec 18 18:36:01 EST 2026

Cards: OP08-049 052 053 054 055 056 059 060 061 063 064 066 068 070 071 072 073 075 079 080 081 082 083 084 085.

No disagreements found: every test passes as a plain `it`.

Not testable through the public API (noted, not disagreements):
- OP08-060 King, official Q16 (Rush stays after the opponent's DON!! drops to 4): no way to lower the opponent's DON!! on my turn with these cards.
- OP08-071 Count Niwatori and OP08-073 Viscount Hiyoko, [Opponent's Turn]: no way to K.O. my own Character on my turn, so the failing side of the turn condition is untested.
- OP08-082 Sasaki and OP08-059 Alber: the engine does not ask the "you may" part of an [Activate: Main] cost (activating is the choice), so declining it is not tested.
