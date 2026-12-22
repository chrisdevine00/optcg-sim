# Held cards group A independent tests: disagreements

Start: Mon Dec 21 14:44:34 EST 2026
End: Mon Dec 21 15:16:05 EST 2026

| Card | Test | Text / Q&A says | Engine did |
| --- | --- | --- | --- |
| OP13-079 Imu | `Q&A: if the other player goes first, that player resolves it first` (`it.fails`) | Q&A (OP13): when both players use this Leader, the player going first plays their Stage first, then the player going second. | p1 chose to go second (p2 plays the first turn), yet the engine asked p1 for the Stage first and p2 second. The order follows seat, not first player. When p1 goes first the order is correct. |

- **Resolved (lead, 2026-12-21): known conflict, not a script bug.** CR 5-2-1-5-1 says the player who chose first or second processes "at the start of the game" effects first; this QA-OP13 entry says the player going first. The engine follows the CR (docs/research/rulings.md RL-30, rules-digest item 62, OPEN-QUESTIONS Q-T1, already on the owner's walk-through list). The `it.fails` stays: it records the Q&A order and will pass if the owner chooses it.
- **Settled (owner, 2026-12-21, Q-T1):** the CR's order. The English OP-13 PDF's answer was a translation slip; the Asia-English Q&A matches the CR. The `it.fails` is now a plain test of the CR order: `CR 5-2-1-5-1 (owner 2026-12-21, Q-T1): the player who chose resolves first, also when going second`.
