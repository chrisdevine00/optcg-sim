# OP-03 independent tests, group 1: disagreements

Started: Sat Dec 19 13:43:25 EST 2026
Ended: Sat Dec 19 13:57:51 EST 2026

Cards covered (19): OP03-001, 002, 003, 004, 005, 009, 010, 011, 012, 013, 014, 015, 016, 021, 022, 058, 076, 077, 099.

## OP03-001 Portgas.D.Ace

Both entries RESOLVED (review m6b-OP-03 R4): the project follows the newer QA-OP17 OP17-040 and CR 10-2-16-1 (rulings.md RL-18): "is attacked" activates at the [On Your Opponent's Attack] timing, before [Blocker] and Counter. QA-OP03 Q4 is superseded. Both tests are now passing `it`s of that order.

1. Test: "Q&A: the "is attacked" effect comes after the Block Step, so nothing is asked before the defender may block" (kept as `it.fails`).
   Text and Q&A: the "when this Leader is attacked" effect activates after the Blocker step (a Blocker Character that takes the attack
   becomes the target, so the effect cannot be used) and before the Counter Step. The engine: right after the opponent declares the
   attack, the first decision is Ace's "trash up to N Events/Stages" question for the defender, before the Block Step.
2. Test: "Q&A: if a Blocker Character takes the attack, the Leader is not attacked and nothing is trashed" (kept as `it.fails`).
   Same cause: with a Blocker available the Q&A says Ace's effect must not be usable once the Blocker redirects the attack; the engine
   asks (and lets the player trash cards for +1000) before the Blocker is chosen, so the Leader can be boosted by a battle it leaves.

Not covered: OP03-005 Q&A "moved once to hand or deck the same turn is not trashed" (needs a bounce effect that is not in scope here).
