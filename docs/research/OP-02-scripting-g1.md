# OP-02 scripting, group 1 of N: readings

Started: Sat Dec 19 14:13:02 EST 2026. Finished: Sat Dec 19 15:22:43 EST 2026.

Cards (19): OP02-001, 025, 026, 049, 072, 093, 004, 008, 009, 010, 011, 012, 014, 015, 016, 017, 018, 019, 021. All `verified: true` (text read on the Limitless OP-02 text page and compared with the data; OP02-093's "1o" typo patch kept and confirmed against the official list). OP02-012 Blenheim is Blocker only: an override with `keywords: ["Blocker"]`, no script. No card is left unscripted. No engine primitive was missing.

## Readings

- **OP02-001 Edward.Newgate (Leader)** "[End of Your Turn] Add 1 card from the top of your Life cards to your hand." Mandatory, a plain move (not damage, no [Trigger]); with no Life nothing happens (QA Q1). It is an effect of yours, so OP02-004's "cannot add Life cards to your hand using your own effects" stops it for that turn (R1).
- **OP02-004 Edward.Newgate** "[On Play] Up to 1 of your Leader gains +2000 power until the start of your next turn. Then, you cannot add Life cards to your hand using your own effects during this turn." "Then" applies even when no Leader is chosen; the restriction stops costs of that kind (Q4) and not damage. "[DON!! x2][When Attacking] K.O. up to 1 ... 3000 power or less": current power, `donGiven: 2`.
- **OP02-008 Jozu** "[DON!! x1] If you have 2 or less Life cards and your Leader's type includes "Whitebeard Pirates", this Character gains [Rush]." A permanent with three conditions (DON!! given 1, Life 2 or less, Leader type); no Rush printed, so `keywords` is empty.
- **OP02-009 Squard** "[On Play] If your Leader's type includes "Whitebeard Pirates", give up to 1 ... -4000 power ... and add 1 card from the top of your Life cards to your hand." As ST15-004: the whole sentence is inside the guard; the Life card is mandatory with or without a -4000 target (Q6, Q7); with no Life it is still playable (Q5).
- **OP02-010 Dogura** "[Activate: Main] You may rest this Character: Play up to 1 red Character other than [Dogura] with a cost of 1 from your hand." Cost `restSelf`; the pick is on public facts (colour, cost, name) only.
- **OP02-011 Vista** "[On Play] K.O. up to 1 of your opponent's Characters with 3000 power or less." Current power; as OP05-010.
- **OP02-012 Blenheim** Blocker only, no script.
- **OP02-014 Whitey Bay** "[DON!! x1] This Character can also attack your opponent's active Characters." Permanent `canAttackActive` with `donGiven: 1` (1 or more); the Leader is not affected (OP06-110's shape; Q11).
- **OP02-015 Makino** "[Activate: Main] You may rest this Character: Up to 1 of your red Characters with a cost of 1 gains +3000 power during this turn." Makino is red and cost 1, so she can pick herself; cost is current cost.
- **OP02-016 Magura** "[On Play] Up to 1 of your red Characters with a cost of 1 gains +3000 power during this turn." She may pick herself.
- **OP02-017 Masked Deuce** "[DON!! x2][When Attacking] K.O. up to 1 ... 2000 power or less." As ST21-010.
- **OP02-018 Marco** "[Blocker] [On K.O.] You may trash 1 card with a type including "Whitebeard Pirates" from your hand: If you have 2 or less Life cards, play this Character card from your trash rested." Colon-less "If" is an effect condition (DECISIONS 2026-11-24, R7): with 3 or more Life the cost may be paid for nothing. Any cause of K.O., either turn. A card that left and came back is a new card (Q12). Blocker is in the override and the script.
- **OP02-019 Rakuyo** "[DON!! x1][Your Turn] All of your Characters with a type including "Whitebeard Pirates" gain +1000 power." Counts himself; a substring of a type, so {Former Whitebeard Pirates} counts too.
- **OP02-021 Seaquake** "[Main] If your Leader's type includes "Whitebeard Pirates", K.O. up to 1 ... 3000 power or less. [Trigger] Give up to 1 of your opponent's Leader or Character cards -3000 power during this turn." The [Trigger] has no condition.
- **OP02-025 Kin'emon (Leader)** "[Activate: Main][Once Per Turn] If you have 1 or less Characters, the next time you play a {Land of Wano} type Character card with a cost of 3 or more from your hand during this turn, the cost will be reduced by 1." No cost colon, so the Characters check is an effect `if` read at activation only (Q18 to Q22); `playCost` `next` uses 1 (OP12-061): a play by an effect neither uses nor spends it (Q21), a Character that does not qualify does not either (Q18, Q19, Q22). Cost is the printed cost of the card in hand (R3).
- **OP02-026 Sanji (Leader)** "[Once Per Turn] When you play a Character with no base effect from your hand, if you have 3 or less Characters, set up to 2 of your DON!! cards as active." `cardPlayed` by you from hand with `hasBaseEffect: false`; the "if" is an effect `if` read at resolution, the played Character counted (Q23); mandatory (Q24); a play by an effect on the opponent's turn counts (Q25) (R4). The Once Per Turn is spent when the check fails.
- **OP02-049 Emporio.Ivankov (Leader)** "[End of Your Turn] If you have 0 cards in your hand, draw 2 cards." Mandatory (Q33); the hand is read as it resolves, so after OP02-065 emptied it the draw happens (Q32). With EB01-022 Inazuma both [End of Your Turn] effects are ordered by the player; Ivankov first draws 4 (QA-EB01 Q8).
- **OP02-072 Zephyr (Leader)** "[When Attacking] DON!! -4: K.O. up to 1 ... cost of 3 or less. Then, this Leader gains +1000 power during this turn." `donMinus: 4` cost (optional by construction); "Then" does not depend on a K.O. (the +1000 follows once the cost is paid).
- **OP02-093 Smoker (Leader)** "[DON!! x1][Activate: Main][Once Per Turn] Give up to 1 of your opponent's Characters -1 cost during this turn. Then, if there is a Character with a cost of 0, this Leader gains +1000 power during this turn." Any Character of either player at cost 0, read as the effect resolves, once (Q71, Q72) (R6).

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| Q1 | OP02-001 | engine/test/cards/OP02-001.test.ts | QA-OP02 Q1: with no Life cards nothing happens and you do not lose |
| Q4 | OP02-004 | engine/test/cards/OP02-004.test.ts | QA-OP02 Q4: then a "add 1 Life card to your hand" cost cannot be paid this turn |
| Q5 | OP02-009 | engine/test/cards/OP02-009.test.ts | QA-OP02 Q5: playable with no Life cards; nothing is added |
| Q6 | OP02-009 | engine/test/cards/OP02-009.test.ts | QA-OP02 Q6, Q7: the Life card is mandatory even when the -4000 is not given |
| Q7 | OP02-009 | engine/test/cards/OP02-009.test.ts | QA-OP02 Q6, Q7: the Life card is mandatory even when the -4000 is not given |
| Q11 | OP02-014 | engine/test/cards/OP02-014.test.ts | QA-OP02 Q11: [DON!! x1] may attack an active Character of the opponent |
| Q12 | OP02-018 | engine/test/cards/OP02-018.test.ts | QA-OP02 Q12: the returned card is a new card (an earlier -2000 power is gone) |
| Q18 | OP02-025 | engine/test/cards/OP02-025.test.ts | QA-OP02 Q18, Q19, Q22: a Character that does not qualify (other type, or a cost of 1) does not use it up |
| Q19 | OP02-025 | engine/test/cards/OP02-025.test.ts | QA-OP02 Q18, Q19, Q22: a Character that does not qualify (other type, or a cost of 1) does not use it up |
| Q20 | OP02-025 | engine/test/cards/OP02-025.test.ts | QA-OP02 Q21: an effect play neither uses nor spends it |
| Q21 | OP02-025 | engine/test/cards/OP02-025.test.ts | QA-OP02 Q21: an effect play neither uses nor spends it |
| Q22 | OP02-025 | engine/test/cards/OP02-025.test.ts | QA-OP02 Q18, Q19, Q22: a Character that does not qualify (other type, or a cost of 1) does not use it up |
| Q23 | OP02-026 | engine/test/cards/OP02-026.test.ts | QA-OP02 Q23: the played Character counts, so 3 Characters before the play is too many |
| Q24 | OP02-026 | engine/test/cards/OP02-026.test.ts | QA-OP02 Q24: with 0 Characters it is mandatory (no choice is offered) |
| Q25 | OP02-026 | engine/test/cards/OP02-026.test.ts | QA-OP02 Q25: also on your opponent's turn (a play from hand by an effect) |
| Q32 | OP02-049 | engine/test/cards/OP02-049.test.ts | QA-OP02 Q32: reads the hand as it resolves, after another [End of Your Turn] emptied it |
| Q33 | OP02-049 | engine/test/cards/OP02-049.test.ts | QA-OP02 Q33: it is mandatory (no choice is offered) |
| Q71 | OP02-093 | engine/test/cards/OP02-093.test.ts | QA-OP02 Q71: a different Character already at cost 0 counts, not only the one reduced |
| Q72 | OP02-093 | engine/test/cards/OP02-093.test.ts | QA-OP02 Q72: +1000 once even with 2 Characters at cost 0 |

Q20 (Trafalgar Law's cost-4 play cannot be a Kin'emon discount: Law plays Characters of cost 3 or less and an effect play pays no cost) is covered by the effect-play test. Q32 is also covered with a real OP02-065 once that card is scripted; here the empty hand is the start position of the test (Q8 of QA-EB01 covers the two-order case with Inazuma).

## Stand-in tests changed

- `engine/test/cards/review-eb01/EB01-022-q8.test.ts` rewritten for the real Ivankov (was: asserts OP02-049 has no ability; planted ability). `engine/test/independent/cards/EB01-022.test.ts` Q8 `it.fails` is now `it`. `engine/test/cards/EB01-022.test.ts` last test uses the real Leader (was a planted copy, which would now run twice). `docs/research/qa-audit/qa_eb01.json` row 8's about and test name updated.
- `engine/test/cards/OP12-119.test.ts` used OP02-049 (via `helpers-op12g3`) as an inert Leader: its [End of Your Turn] draw decked out the test, so the test strips Ivankov's abilities with `withAbilities(state, 'OP02-049', [])`. The other 15 files that use OP02-049 (helpers `-a09g4`, `-a10g3`, `-eb01g1`, `-eb05g2`, `-op12g3`, `-op13g3`, `-op16g1`, `-eb01-ind-g1`, `-eb01-ind-g2`, `kit-op09d`, and EB01-028, EB05-024, OP11-076) and the 266 tests that import those helpers pass unchanged. The tests that use OP02-001 as the inert `WHITEBEARD_LEADER` (39 files) pass unchanged.

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-02 | OP02-001 | "[End of Your Turn] Add 1 card from the top of your Life cards to your hand" | An effect of yours: OP02-004's restriction stops it for that turn | The mandatory effect is not "using your own effects" (no ruling says so) | engine/test/cards/OP02-001.test.ts |
| OP-02 | OP02-004 | "Then, you cannot add Life cards ..." | Applies even when no Leader is chosen for the +2000 | Only after the +2000 was given | engine/test/cards/OP02-004.test.ts |
| OP-02 | OP02-025 | "a {Land of Wano} type Character card with a cost of 3 or more" | Printed cost of the card in hand; an effect play neither uses nor spends it | none | engine/test/cards/OP02-025.test.ts |
| OP-02 | OP02-026 | "When you play a Character with no base effect from your hand" | Any play from hand, by the rules or an effect; a Character with only keywords has no base effect | A rule play only | engine/test/cards/OP02-026.test.ts |
| OP-02 | OP02-018 | "You may trash 1 card ...: If you have 2 or less Life cards, play this Character" | Colon-less "If" is an effect condition: the cost may be paid with 3 or more Life for nothing | The cost is offered only with 2 or less Life | engine/test/cards/OP02-018.test.ts |
| OP-02 | OP02-093 | "if there is a Character with a cost of 0" | Either player's Characters, read as the effect resolves | The opponent's only | engine/test/cards/OP02-093.test.ts |
| OP-02 | OP02-072 | "K.O. up to 1 ...: Then, this Leader gains +1000 power" | "Then" does not need a K.O.; it happens once the DON!! -4 cost is paid | +1000 only if a Character was K.O.'d | engine/test/cards/OP02-072.test.ts |
