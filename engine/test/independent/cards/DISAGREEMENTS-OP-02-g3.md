# OP-02 independent tests, group 3: disagreements

Start: Sat Dec 19 15:17:57 EST 2026
End: Sat Dec 19 15:31:39 EST 2026

- OP02-065 Mr.3(Galdino), `Q&A: with the Leader [Emporio.Ivankov] it can be resolved first so the Leader then draws 2`: the official Q&A says that with Mr.3's [End of Your Turn] trashing the last card, the Leader [Emporio.Ivankov]'s [End of Your Turn] ("if you have 0 cards in hand, draw 2") can then be used to draw 2 cards, so the turn player may order the two end-of-turn effects. The engine resolves the Leader's effect first (hand still 1 card, no draw) and then Mr.3's; from a 1-card hand only the outcomes "hand 1, nothing trashed" and "hand 0, 1 trashed, no draw" are reachable, never "hand 2".

Observation, not a disagreement: OP02-051 Emporio.Ivankov, when no card in hand can be played, still shows an empty "play up to 1" choose decision (min 0, max 0, only `done` legal). The tests accept both an empty prompt and no prompt.

## Resolved (Q&A ledger pass, 2026-12-19)

The OP02-065 / OP02-049 disagreement above is gone: with OP02-049 scripted the engine offers the turn player an `order` decision for the two [End of Your Turn] effects (`drainPending` in `engine/src/flow.ts`), and Mr.3 first empties the hand so the Leader then draws 2. The `it.fails` is now a passing `it`; `OP02-049.test.ts` has Q32 for both orders.
