# OP-07 independent tests, group 3: disagreements

Start: Fri Dec 18 19:10:16 EST 2026
End: Fri Dec 18 19:28:10 EST 2026

- OP07-053 Portgas.D.Ace, `"in any order": both orders of the two placed cards on top can be reached`: the text says the 2 cards are placed at the top or bottom of the deck "in any order", so the player chooses their order. The engine asks only for the 2 cards (picked in canonical instance order) and one top/bottom option, never an order, so only one order of a given pair is reachable.

**Resolved 2026-12-18:** the OP-08 review fix (R3, ENGINE_VERSION 0.5.22) asks the owner for the order; the test now passes as `it`.
