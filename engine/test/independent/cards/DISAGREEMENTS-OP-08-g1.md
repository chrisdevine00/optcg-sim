# OP-08 independent tests, group 1: disagreements with the engine

Start: Fri Dec 18 18:21:37 EST 2026
End: Fri Dec 18 18:39 EST 2026

One entry per `it.fails` test.

- OP08-050 Namule, test `"in any order": for a chosen pair, both orders of the two cards can be reached on top`. The text says "place 2 cards from your hand at the top or bottom of your deck in any order", so after choosing a pair (and top or bottom) the player should pick which of the two sits above the other. The engine asks for the two cards (canonical order only) and then top or bottom, with no `order` decision: of the 6 ordered tops reachable by the text only 3 are reachable (one order per pair). OP08-007 Chopper, by contrast, does offer an `order` decision for "in any order". **Ruling (review m6b-OP-08 R3): the independent test is right, the engine was wrong. Fixed in the fix round (ENGINE_VERSION 0.5.22): the `topOrBottom` placement now asks the order; the `it.fails` is an `it`.**
