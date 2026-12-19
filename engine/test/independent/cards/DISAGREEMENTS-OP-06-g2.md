# OP-06 independent tests, group 2: disagreements

Start: Fri Dec 18 20:13:39 EST 2026
End: Fri Dec 18 20:30:43 EST 2026

One line each: card, test name, what the text says, what the engine did.

- OP06-035 Hody Jones, "the 2 may be 1 Character and 1 DON!! (a shared total)" and "the opponent having active DON!! does not take the choice away": the text lets the player rest up to a total of 2 opposing Characters or DON!!, so the player chooses. With the opponent holding 3 active DON!! the engine rests 2 DON!! at once without asking, so no Character can be chosen (with 1 active DON!! it offers only "done"; with 0 it offers the Characters).

## Resolved (m6b review fix round, R5)

- OP06-035 Hody Jones: the engine was right. It asks one choice of up to 2 over the opponent's Characters and their DON!! class. The independent `play` helper (`payFromActive`) answered any choice holding a `costActive` candidate as if it were the play cost, so it rested the opponent's DON!! for the player. The helper now answers only a cost choice (`decision.purpose === 'cost'`), and both tests are plain `it` tests (1 Character + 1 DON!!, and 2 Characters with the opponent holding active DON!!).
