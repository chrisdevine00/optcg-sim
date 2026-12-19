# ST-10 to ST-14 independent tests, group 2 (ST12, ST14): disagreements with the engine

Start: Fri Dec 18 23:08 EST 2026
End: Fri Dec 18 23:31 EST 2026

One entry per `it.fails` test.

- ST12-016 Lion Strike, tests `"CR 2-7-5: a Leader has no cost, so the opponent Leader is not a legal target"` and `"with only a cost-5 Character and a Leader on their side nothing can be rested"`. The text says "Rest up to 1 of your opponent's Leader or Character cards with a cost of 4 or less". Only Characters, Events and Stages have a cost (CR 2-7-5, rules-digest 29), so a Leader never meets "a cost of 4 or less". The engine offers the opponent Leader as a target (with a cost-5 Character on their side the choose still lists the Leader). Confidence is moderate: no official Q&A in the repo settles it, so a reviewer may rule that the Leader is meant to be targetable (cost filter applying to Characters only).
  - Resolved (review m6b-ST-10-14 R3): M6b-Q48, the Leader is always eligible; the tests were corrected. Both are now `it`: the opponent Leader is offered, and with a cost-5 Character beside it the choices are exactly the Leader.
