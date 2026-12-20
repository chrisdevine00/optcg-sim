# ST-01-09 independent tests, group 2: disagreements

Start: Sat Dec 19 20:27:02 EST 2026
End: Sat Dec 19 20:39:37 EST 2026

- ST03-016 | `(Q51) returning the attacker ends the battle at once: no Counter Step is left open` | Q&A: if the attacking Character is no longer on the field the battle ends without anything happening | after the [Counter] returns the attacker the engine still waits on p1's Counter Step (only `endCounter` is legal); no damage follows once it is ended.
- ST03-016 | `(Q51) returning the attacked Character ends the battle at once: no Counter Step is left open` | Q&A: same, for the attacked Character | after returning it the engine still waits on p1's Counter Step; no damage follows once it is ended.

**Resolved (lead, 2026-12-19):** the engine follows CR 7-1-3-1-3: the moved-card check runs at the end of the Counter Step, so the step stays open and the battle then ends with nothing happening, which is what Q51 rules. Both tests now assert that.
