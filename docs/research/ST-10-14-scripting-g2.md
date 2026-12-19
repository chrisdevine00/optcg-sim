# ST-10 to ST-14 scripting, group 2 of 3: readings

Started 2026-12-18 22:46 EST, finished 2026-12-18 23:10 EST (26 cards). Cards: ST12-001, 002, 003, 006, 007, 008, 010, 011, 012, 013, 014, 016, 017 and ST14-001, 002, 003, 004, 006, 007, 008, 009, 011, 012, 014, 015, 016 (all `verified: true`, none left unscripted). No gap and no engine change was needed. ST14-014's override (name "Gum-Gum Giant Rifle", type Straw Hat Crew) was verified against its Limitless page on 2026-12-18 and `cards:update` re-run; the page agrees with the audit. One line per reading, with the card text.

- **ST12-001 Roronoa Zoro & Sanji** "[DON!! x1][When Attacking][Once Per Turn] You may return 1 of your Characters with a cost of 2 or more to the owner's hand: Set up to 1 of your Characters with 7000 power or less as active." Optional cost; the cost Character leaves before the target is chosen, so it cannot be set active; 7000 is current power, given DON!! included (Q1); with no eligible target no prompt is asked.
- **ST14-001 Monkey.D.Luffy (Leader)** "[DON!! x1] All of your Characters gain +1 cost. If you have a Character with a cost of 8 or more, this Leader gains +1000 power." Two permanents, both gated by `donGiven: 1` (R19); the cost layer is read first, so a cost-7 Character raised to 8 gives the +1000; field Characters only (Q1).
- **ST14-003 Sanji, ST14-002 Usopp, ST14-007 Nico Robin, ST14-009 Franky, ST14-012 Luffy** "a Character with a cost of N or more": any Character of yours on the field, the card itself included (QA-ST14 Q3 to Q8), read at its current cost when the effect resolves (ST14-009 and ST14-012 are live permanents).
- **ST12-003 Dracule Mihawk** "[On Play] If you have 2 or less Characters, play up to 1 [Muggy Kingdom] type or "Slash" attribute Character card with a cost of 4 or less other than [Dracule Mihawk] from your hand rested." Count includes Mihawk (Q2); the type and attribute are an `any`; the play is rested; the pick is asked at max 0 (nothing gates on the hand).
- **ST12-010 Emporio.Ivankov, ST12-013 Zeff, ST12-017 Plastic Surgery Shot** "Reveal 1 card from the top of your deck and play up to 1 Character card with a cost of 2. Then, place the rest at the top or bottom of your deck." As OP08-052: only the revealed card can be played (Q5), "the rest" is the revealed card when it was not played (Q6); "up to 1" may be declined, then the card is placed; Zeff's play is rested. ST12-010's "[When Attacking][Once Per Turn] Draw 1 card if you have 6 or less cards in your hand" is an effect `if` (a public hand size).
- **ST12-013 Zeff, ST12-014 Duval** "Look at 3 cards from the top of your deck and place them at the top or bottom of the deck in any order." As OP11-049: `lookAtTop` 3, nothing taken, `topOrBottomAnyOrder`.
- **ST14-016 I Have My Crew!!, ST14-004 Jinbe, ST14-008 Haredas, ST14-011 Heracles** "gains +N cost until the end of your opponent's next turn" (R20): `untilEndOfOpponentsNextTurn`; given on your turn it lasts through the opponent's next turn; stacks. ST14-016's target is any of your Characters; the others black {Straw Hat Crew} Characters (Jinbe himself is not one).
- **ST14-008 Haredas** "Then, if you have a Character with a cost of 8 or more, draw 1 card and trash 1 card from your hand." The condition is read after the +2 cost is given (a cost-6 Character raised to 8 counts); the trash is exactly 1 and may be the drawn card.
- **ST12-002 Kuina** "[Activate: Main] You may rest this Character: Rest up to 1 ... cost of 4 or less. [Trigger] Play this card." Rest cost paid even with nothing chosen; [Trigger] as OP07-008.
- **ST12-006 Yosaku & Johnny** "[DON!! x1][When Attacking] Choose one: Rest ... / K.O. up to 1 of your opponent's rested Characters with a cost of 2 or less." `chooseOne`; the K.O. mode needs a rested target.
- **ST12-007 Rika** "[On Play] (2): If your opponent has 3 or more Life cards, set up to 1 of your "Slash" attribute Characters with a cost of 4 or less as active." Optional `restDon: 2` cost, paid before the Life condition is read (a failing condition still spends the DON!!).
- **ST12-012 Charlotte Pudding** "[Activate: Main] Return this Character to the owner's hand." R7: no cost, no Once Per Turn; written as a `move` of `characters` with `isSelf` (audit note).
- **ST12-016 Lion Strike** "[Main] / [Counter] Rest up to 1 of your opponent's Leader or Character cards with a cost of 4 or less. [Trigger] Activate this card's [Main] effect." The Leader is always eligible (as OP10-035, M6b-Q48, `any` [Leader, cost <= 4]); the ability id is `main` for both timings.
- **ST14-014 Gum-Gum Giant Rifle** "[Counter] If you have a Character with a cost of 8 or more, up to 1 of your Leader or Character cards gains +3000 power during this battle. [Trigger] Add up to 1 of your Character cards with a cost of 2 or less from your trash to your hand." Effect `if`; the trash pick is on public facts only.
- **ST14-015 Gum-Gum Diable ... Phoenix Cannon** "[Main] ... gains +3000 power during this turn. Then, if you have a Character with a cost of 8 or more, K.O. up to 1 ... cost of 2 or less. [Trigger] If ..., K.O. ... cost of 5 or less." The power step is independent of the condition; the "if" is read after it.
- **ST14-006 Nami** "[On Play] If you have 6 or less cards in your hand and a Character with a cost of 8 or more, draw 1 card." Nami has left the hand when the count is read.

No engine bugs found. No "any number in your deck" card, so no `DECK_RULES` entry needed.

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| QA-ST12 Q1 | ST12-001 | engine/test/cards/ST12-001.test.ts | QA-ST12 Q1: the 7000 limit is current power: a base-7000 Character with a DON!! card given cannot be set active |
| QA-ST12 Q2 | ST12-003 | engine/test/cards/ST12-003.test.ts | QA-ST12 Q2: with 3 Characters including Mihawk the effect does not play a card |
| QA-ST12 Q3 | ST12-011 | engine/test/cards/ST12-011.test.ts | QA-ST12 Q3: the +2000 is kept when the hand grows to 6 or more afterwards |
| QA-ST12 Q4 | ST12-011 | engine/test/cards/ST12-011.test.ts | QA-ST12 Q4: activated twice in one turn (set active by ST12-001), it gains +4000 in all |
| QA-ST12 Q5 | ST12-010 | engine/test/cards/ST12-010.test.ts | QA-ST12 Q5: a cost-2 Character in the hand cannot be played; only the revealed card can |
| QA-ST12 Q6 | ST12-010 | engine/test/cards/ST12-010.test.ts | QA-ST12 Q6: "the rest" is the revealed card, not the hand: the hand is untouched whichever way it goes |
| QA-ST14 Q1 | ST14-001 | engine/test/cards/ST14-001.test.ts | QA-ST14 Q1: Characters in hand are not changed (the +1 cost is for the field only) |
| QA-ST14 Q2 | ST14-001 | engine/test/cards/ST14-001.test.ts | QA-ST14 Q2: on the opponent's turn the +1000 ends when the last Character with a cost of 8 or more leaves |
| QA-ST14 Q3 | ST14-002 | engine/test/cards/ST14-002.test.ts | QA-ST14 Q3: Usopp counts himself when his own cost is 8 or more |
| QA-ST14 Q4 | ST14-003 | engine/test/cards/ST14-003.test.ts | QA-ST14 Q4, Q5: Sanji counts himself: with ST14-001 and a DON!! card given he is a 6-cost Character and his own [On Play] works |
| QA-ST14 Q5 | ST14-003 | engine/test/cards/ST14-003.test.ts | QA-ST14 Q4, Q5: Sanji counts himself: with ST14-001 and a DON!! card given he is a 6-cost Character and his own [On Play] works |
| QA-ST14 Q6 | ST14-007 | engine/test/cards/ST14-007.test.ts | [When Attacking]: the same effect; QA-ST14 Q6: Robin counts herself when her own cost is 8 or more |
| QA-ST14 Q7 | ST14-009 | engine/test/cards/ST14-009.test.ts | QA-ST14 Q7: Franky counts himself when his own cost is 6 or more |
| QA-ST14 Q8 | ST14-012 | engine/test/cards/ST14-012.test.ts | QA-ST14 Q8: Luffy counts himself when his own cost is 10 or more |

(QA-ST14 Q9 is ST14-017, scripted earlier.)

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| ST-14 | ST14-001 | "[DON!! x1] All of your Characters gain +1 cost. If you have a Character with a cost of 8 or more, this Leader gains +1000 power." (R19) | [DON!! x1] covers both sentences | only the first sentence | ST14-001.test.ts |
| ST-14 | ST14-004, -008, -011, -016 | "gains +N cost until the end of your opponent's next turn" (R20) | given on your turn, lasts through the opponent's next turn and stacks | none | ST14-004.test.ts, ST14-016.test.ts |
| ST-14 | ST14-008 | "Then, if you have a Character with a cost of 8 or more, draw 1 card and trash 1 card" | the condition is read after the +2 cost is given | read before the cost | ST14-008.test.ts |
| ST-12 | ST12-016 | "Rest up to 1 of your opponent's Leader or Character cards with a cost of 4 or less" (M6b-Q48) | the Leader is always eligible | the Leader is never eligible (no cost) | ST12-016.test.ts |
| ST-12 | ST12-007 | "[On Play] (2): If your opponent has 3 or more Life cards, set up ..." | the (2) is an optional cost paid before the condition is read | the condition gates the cost | ST12-007.test.ts |
| ST-12 | ST12-012 | "[Activate: Main] Return this Character to the owner's hand." (R7) | no cost, no Once Per Turn; given DON!! go to the cost area rested | none | ST12-012.test.ts |
