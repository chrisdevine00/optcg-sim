# OP-05 independent tests, group 3: disagreements with the engine

Started: Fri Dec 18 21:56:04 EST 2026
Ended: Fri Dec 18 22:05:59 EST 2026

Cards: OP05-058 059 060 061 062 063 064 066 067 068 069 070 071 072 073 074 075 078 079 081 082 084 085 086 087.

1. OP05-087 Hakuba, test "Q&A: choosing my [Fukurou] (cannot be K.O.'d by effects) as the cost: not K.O.'d and no -5 cost" (`it.fails`): the official Q&A says OP03-088 Fukurou (cannot be K.O.'d by effects) chosen for the "You may K.O. 1 of your Characters" cost is not K.O.'d and the -5 cost is not given. The engine K.O.'d Fukurou (it went to the trash) and then still asked for the -5 cost target.

Not a disagreement on my cards, a data note: OP01-079 Ms. All Sunday prints [Blocker] in its text but `keywords` is empty in cards/data, so the engine does not let it block (found while choosing scenery; the tests use ST38-007 instead).

Not testable through the public API (noted): OP05-087 Q&A with OP04-082 Kyros (not written; same shape as the Fukurou case).

**Settled (OP-05 engine wave, 2026-12-18): the engine was right; the test changed.** OP03-088 Fukurou is not scripted on this branch (the OP-03 set comes later), so its "cannot be K.O.'d by effects" did not exist in the game and the cost K.O. went through. The engine's cost K.O. already respects that protection (a cost is part of the effect; `engine/test/cards/OP05-087.test.ts` Q32 plants it and passes). The test now gives Fukurou its printed text with `withAbilities` and is `it`; it passes.
