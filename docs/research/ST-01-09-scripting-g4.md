# ST-01-09 scripting, group 4 of 9: readings

Started: Sat Dec 19 19:14:37 EST 2026. Finished: Sat Dec 19 20:21:11 EST 2026.

Cards (20): ST06-001, ST07-001, ST05-016, ST05-017, ST06-002, ST06-004, ST06-005, ST06-006, ST06-007, ST06-010, ST06-012, ST06-014, ST06-015, ST06-016, ST06-017, ST07-003, ST07-004, ST07-005, ST07-007, ST07-008. 19 scripted and tested; ST06-007 Tsuru is keyword-only (a `verified: true` override with `keywords: ["Blocker"]`, no script). None of the 20 had an override: each now has one, read by hand against the official list (series 569005, 569006, 569007; the ST-05 cards from the cached series page and the ST-06 and ST-07 cards read with a web reader on 2026-12-19). Every name, cost, power, attribute, type, text and [Trigger] matches the data; no text patches were needed. Limitless was not read separately. One line per reading, with the card text.

- **ST06-001 Sakazuki (Leader)** "[Activate: Main] [Once Per Turn] (3) (You may rest the specified number of DON!! cards in your cost area.) You may trash 1 card from your hand: K.O. up to 1 of your opponent's Characters with a cost of 0." Costs `restDon: 3` and a hand trash of exactly 1, both before the colon, so neither is paid alone (and the ability is not offered with fewer than 3 active DON!! or an empty hand); [Once Per Turn]; the K.O. is on the current cost (0), opposing Characters only (the Leader is not a candidate); "up to 1" may be left empty after the costs. As OP02-099 / OP02-102's shapes.
- **ST07-001 Charlotte Linlin (Leader)** "[DON!! x2] [When Attacking] You may add 1 card from the top or bottom of your Life cards to your hand: If you have 2 or less Life cards, add up to 1 card from your hand to the top of your Life cards." OP06-106's cost with `donGiven: 2` and an effect `if` on `cmp life you <= 2` read after the cost (QA-ST07 Q1: 3 Life, the card added makes 2; Q2: with 4 Life the cost is paid and nothing is added; Q3: with 0 Life the cost cannot be paid). The hand card goes face-down to the top; "up to 1" may be left empty; adding to the hand is not damage (no [Trigger]).
- **ST05-016 Lion's Threat Imperial Earth Bind** "[Main] DON!! -2: K.O. up to 1 of your opponent's Characters with a cost of 5 or less. [Trigger] Add up to 1 DON!! card from your DON!! deck and set it as active." As EB01-039: a `donMinus: 2` cost, current cost, "up to 1" may be empty; the [Trigger] is `addDon` active, up to 1.
- **ST05-017 Union Armada** "[Counter] Up to 1 of your {FILM} type Leader or Character cards gains +4000 power during this battle. If that card is a Character, that Character cannot be K.O.'d during this turn. [Trigger] Add up to 1 DON!! ..." The +4000 target is bound (`bind: 't'`); `if ref t matches Character` then `restrict cannotBeKOd` (no cause: effect and battle, QA-ST05 Q6) for the turn on that card. The {FILM} type is the exact type; a Leader gets only the +4000; with "up to 1" left empty nobody is protected.
- **ST06-002 Koby** "[On Play] You may trash 1 card from your hand: K.O. up to 1 of your opponent's Characters with a cost of 0." OP02-099's form with `cost eq 0` (QA-ST06 Q1: playable with an empty hand, the [On Play] cannot be activated).
- **ST06-004 Smoker** "This Character cannot be K.O.'d by effects. [DON!! x1] If there is a Character with a cost of 0, this Character gains [Double Attack]." A permanent `cannotBeKOd` cause `effect` on itself (OP02-102; QA-ST06 Q3: [OP01-094 Kaido]'s "K.O. all" does not K.O. it), and a second permanent with `donGiven: 1` and `exists` over either player's Characters of current cost 0 granting [Double Attack] (EB01-045's condition), read continuously (Q2: lost when the last cost 0 Character leaves before the Damage Step, 1 damage). Audit R9, logged below.
- **ST06-005 Sengoku** "[When Attacking] Give up to 1 of your opponent's Characters -4 cost during this turn." OP02-105's form without the DON!! condition; the cost cannot go below 0.
- **ST06-006 Tashigi** "[Activate: Main] You may rest this Character: Give up to 1 of your opponent's Characters -2 cost during this turn." OP08-082's form with one cost (`restSelf`); "up to 1" may be empty, Tashigi is still rested.
- **ST06-007 Tsuru** "[Blocker]" Keyword only: no script.
- **ST06-010 Helmeppo** "[On Play] Give up to 1 of your opponent's Characters -3 cost during this turn." The OP02-105 effect on [On Play].
- **ST06-012 Monkey.D.Garp** "[Activate: Main] You may trash 1 card from your hand and rest this Character: K.O. up to 1 of your opponent's Characters with a cost of 4 or less." Both costs in one list, paid in full (QA-ST06 Q4); no [Once Per Turn] (resting is the limit); current cost.
- **ST06-014 Shockwave** "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then, K.O. up to 1 of your opponent's active Characters with a cost of 3 or less. [Trigger] K.O. up to 1 of your opponent's Characters with a cost of 4 or less." OP05-039's shape with `state active` and cost <= 3; the attacker that attacked is rested, so it is not a target. The [Trigger] has no state filter.
- **ST06-015 Great Eruption** "[Main] Draw 1 card. Then, give up to 1 of your opponent's Characters -2 cost during this turn. [Trigger] Your opponent chooses 1 card from their hand and trashes it." Draw first, then the target (QA-ST06 Q6); the [Trigger] is OP03-095's `trashFromHand` with the opponent choosing (Q5: an empty hand, nothing happens).
- **ST06-016 White Out** "[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this battle. [Trigger] Draw 1 card and none of your Characters can be K.O.'d during this turn." The [Trigger] draws and then restricts all of your Characters on the field at that moment (no pick); one played later is not protected (QA-ST06 Q7).
- **ST06-017 Navy HQ (Stage)** "[On Play] Give up to 1 of your opponent's Characters -1 cost during this turn. [Activate: Main] You may rest this Stage: If your Leader has the {Navy} type, give up to 1 ..." The "If" is after the cost colon, so it is an effect condition (B3A-R1, DECISIONS 2026-11-24): with another Leader the Stage is rested and nothing happens. Different targets for the two effects are allowed (QA-ST06 Q8). The {Navy} Leader type is the exact type.
- **ST07-003 Charlotte Katakuri** "[On Play] Look at up to 1 card from the top of your or your opponent's Life cards, and place it at the top or bottom of the Life cards. Then, if you have less Life cards than your opponent, this Character gains [Rush] during this turn." OP06-099's `lookAtLife`, then a `cmp life you < life opponent` effect `if`; the [Rush] is given even if the look was skipped ("up to 1").
- **ST07-004 Charlotte Snack** "[DON!! x1] [When Attacking] You may add 1 card from the top or bottom of your Life cards to your hand: This Character gains [Banish] and +1000 power during this battle." P-073's `lifeToHand` cost with `donGiven: 1`; both bonuses last the battle.
- **ST07-005 Charlotte Daifuku** "[DON!! x1] [When Attacking] You may add 1 card from the top or bottom of your Life cards to your hand: Add up to 1 card from the top of your deck to the top of your Life cards." OP03-102's script (it has [DON!! x2]).
- **ST07-007 Charlotte Brulee** "[Blocker] [Trigger] Play this card." The keyword in `keywords`; the [Trigger] is OP07-008's `play self`.
- **ST07-008 Charlotte Pudding** "[On Play] Look at up to 1 card from the top of your or your opponent's Life cards, and place it at the top or bottom of the Life cards." OP06-099's text exactly.

Stand-ins: ST06-001 (Sakazuki) and ST07-001 (Linlin) are test Leaders; the full engine, ai, app and cards suites were run after scripting (see the report). `engine/test/cards/helpers-op03g5.ts` already clears Linlin's text for the OP-03 tests (`inert`).

Hidden-zone gates: none. The only conditions read public counts (Life), the DON!! given, or Characters on the field.

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| QA-ST05 Q6 | ST05-017 | engine/test/cards/ST05-017.test.ts | "Q6: also in battle: the protected Character survives an attack that out-powers it" and the first test (an effect K.O.) |
| QA-ST06 Q1 | ST06-002 | engine/test/cards/ST06-002.test.ts | "Q1: playable with an empty hand, but the [On Play] cannot be activated" |
| QA-ST06 Q2 | ST06-004 | engine/test/cards/ST06-004.test.ts | "Q2: loses [Double Attack] when the cost 0 Character leaves before the Damage Step (1 damage)" |
| QA-ST06 Q3 | ST06-004 | engine/test/cards/ST06-004.test.ts | "Q3: [OP01-094 Kaido]'s "K.O. all" [On Play] does not K.O. it" |
| QA-ST06 Q4 | ST06-012 | engine/test/cards/ST06-012.test.ts | "Q4: not offered with no card in hand, nor with Garp already rested (both costs or none)" |
| QA-ST06 Q5 | ST06-015 | engine/test/cards/ST06-015.test.ts | "Q5: with an empty opposing hand the [Trigger] may be activated and nothing happens" |
| QA-ST06 Q6 | ST06-015 | engine/test/cards/ST06-015.test.ts | "Q6: the target is chosen after the draw (the card is already in hand)" |
| QA-ST06 Q7 | ST06-016 | engine/test/cards/ST06-016.test.ts | "Q7: a Character played afterwards in the same turn is not protected" |
| QA-ST06 Q8 | ST06-017 | engine/test/cards/ST06-017.test.ts | "Q8: the [On Play] and the [Activate: Main] may lower different Characters" |
| QA-ST07 Q1 | ST07-001 | engine/test/cards/ST07-001.test.ts | "Q1: with 3 Life the cost leaves 2, so a hand card is added to the top of Life" |
| QA-ST07 Q2 | ST07-001 | engine/test/cards/ST07-001.test.ts | "Q2: with 4 Life the cost is paid but nothing is added (3 Life left)" |
| QA-ST07 Q3 | ST07-001 | engine/test/cards/ST07-001.test.ts | "Q3: with 0 Life the cost cannot be paid" |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| ST-06 | ST06-004 Smoker | "If there is a Character with a cost of 0" | Either player's Character, current cost, read continuously (QA-ST06 Q2 settles the continuous read) (audit R9) | The opponent's Characters only | engine/test/cards/ST06-004.test.ts |
| ST-07 | ST07-003 Charlotte Katakuri | "if you have less Life cards than your opponent" | Compared when the effect resolves, after the look (the look changes no count), strictly fewer; given even if the look was skipped | Compared at the start of the [On Play] | engine/test/cards/ST07-003.test.ts |
