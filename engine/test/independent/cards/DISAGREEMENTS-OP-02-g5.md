# OP-02 group 5 independent tests: disagreements

Start: Sat Dec 19 15:34:58 EST 2026
End: Sat Dec 19 15:53:39 EST 2026

Cards: OP02-100 101 102 103 104 105 106 110 111 112 113 114 115 117 118 119 120 121, and the wave cards OP02-002 064 071.

No disagreements: every test passes, none is kept as `it.fails`.

Notes (not disagreements):
- Scenery that did not work as written: the [On Play] DON!! -1 abilities of OP02-076, OP02-078 (needs a [SMILE] in hand), OP02-079 and OP02-085 never asked for the DON!! cost in a plain scenario (Linlin or Kaido Leader, 10 active DON!!, a cost 2 Character on the opponent's side); the same shape works for OP06-075, OP11-063, EB01-031 and Uta (OP02-120). Not one of my cards, so no test; worth a look in the group that owns them.
- The engine folds a "You may" activation cost into the activate step (OP02-112 Bell-mere): there is no second "you may" after activating, so no test asserts one.
- OP02-071 Magellan: the card text in the data has no [Activate: Main]; the "[Your Turn]" part is tested only with DON!! returned on your own turn (no scenery was found that returns your DON!! on the opponent's turn).
- OP02-064 Bentham: the Q&A also mentions an [End of Your Turn] effect that the card text in the data does not have; only the printed [When Attacking] is tested.
- A cost never shows below 0 (Sengoku, Tashigi, Tsuru, Ice Age tests assert cost 0 for a cost 1 target).

## Resolved (fix round, 2026-12-19)

- "The [On Play] DON!! -1 abilities of OP02-076, -078, -079 and -085 never asked for the DON!! cost": the cause was the stale registry (see g4: the group 4 scripts were not listed when the blind tests ran). At the head the cost is asked whenever it can be paid, with no target, with no [SMILE] in hand, with rested DON!! only, and under three Leaders (`engine/test/cards/review-op02/probes.test.ts`). Not an engine fault.
- "The Q&A for OP02-064 mentions an [End of Your Turn] effect" and "OP02-071 ... has no [Activate: Main]": a misread of the PDF layout, where a card's header follows its questions. The [End of Your Turn] question (Q46) sits between the OP02-064 and OP02-065 headers, so it is OP02-065 Mr.3's; the "[Activate: Main] number correct" question (Q59) is OP02-082 Byrnndi World's. The ledger attributes both correctly and our card data is right.
