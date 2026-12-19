# ST-10 / ST-11 scripting, group 1 of the ST-10 to ST-14 wave: readings

Started 2026-12-18 22:46 EST, finished 2026-12-18 23:06 EST (21 cards, about 20 minutes).

Cards: ST10-001, 002, 003, 004, 005, 006, 007, 008, 009, 011, 012, 013, 014, 015, 016, 017, ST11-001, 002, 003, 004, 005 (all scripted, none left). All overrides `verified: true`; ST10-001 had none: its name, colors (Red/Purple), type, power and text were read on its Limitless page (2026-12-18) and match the data, so an override was added (`cards/overrides/ST10-001.json`). No [Trigger] or keyword differs from the data. No engine gap needed; no `DECK_RULES` entry needed.

## Readings (one line per card, with the card text)

- **ST10-001 Trafalgar Law** "[Activate: Main] [Once Per Turn] DON!! -3: Place up to 1 of your opponent's Characters with 3000 power or less at the bottom of the owner's deck, and play up to 1 Character card with a cost of 4 or less from your hand." Two independent "up to" parts (Q1, Q2); the DON!! -3 is a cost; the Character play asks at max 0 (no hand gate).
- **ST10-002 Monkey.D.Luffy** "If you have 0 DON!! cards on your field or 8 or more DON!! cards on your field, add up to 1 DON!! card from your DON!! deck and set it as active." Colon-less If: an effect condition (B3A-R1); the engine does not offer an ability whose effect would do nothing, so it is offered only with 0 or 8+ (the cost area and given DON!!, Q4).
- **ST10-003 Eustass"Captain"Kid** "[Your Turn] If you have 4 or more Life cards, give this Leader -1000 power." A permanent with `yourTurn` and a Life condition, read continuously (R1).
- **ST10-004 Sanji** "[On Play] If your opponent has a Character with 5000 or more power, this Character gains [Rush] during this turn." Effect `if` on current power; the grant stays when the condition ends (Q5).
- **ST10-005 Jinbe** "[DON!! x1] [When Attacking] Give up to 1 of your opponent's Characters -2000 power during this turn." `donGiven: 1` is 1 or more; Characters only.
- **ST10-006 Monkey.D.Luffy** "[Once Per Turn] When your opponent activates a [Blocker], K.O. up to 1 of your opponent's Characters with 8000 power or less." `blockerActivated` by opponent; any Character (Q6); K.O.ing the blocker ends the battle (Q7).
- **ST10-007 Killer** "[Your Turn] [Once Per Turn] When a DON!! card on your field is returned to your DON!! deck, K.O. up to 1 of your opponent's rested Characters with a cost of 3 or less." `donReturned` owner you, no cause (Q8), `yourTurn`.
- **ST10-008 Shachi & Penguin** "[On Play] If you have 3 or less DON!! cards on your field, add up to 2 DON!! cards from your DON!! deck and rest them." `donOnField` (cost area plus given). A Character cost 4 played by the rules leaves 4 DON!! on the field, so the condition is met only after a play by an effect or a cost reduction.
- **ST10-009 Jean Bart** "[On Play] (1): Add up to 1 DON!! card from your DON!! deck and set it as active." `restDon: 1` cost, optional; "up to 1" may be None.
- **ST10-011 Heat** "[Your Turn] [Once Per Turn] When a DON!! card on your field is returned to your DON!! deck, this Character gains +2000 power until the start of your next turn." As ST10-007 (Q10).
- **ST10-012 Bepo** "[On Play] / [When Attacking] If your opponent has more DON!! cards on their field than you, add up to 1 DON!! card from your DON!! deck and rest it." `donOnField` both sides, strictly greater.
- **ST10-013 Eustass"Captain"Kid** "[On Play] / [When Attacking] DON!! -1: Up to 1 of your Leader gains +1000 power until the start of your next turn." Optional DON!! -1 cost; Leader pick at "up to 1".
- **ST10-014 Wire** "[Blocker] [Once Per Turn] When a DON!! card on your field is returned to your DON!! deck, draw 1 card and trash 1 card from your hand." No [Your Turn]: either turn (Q11); mandatory (Q12).
- **ST10-015 Gum-Gum Giant Sumo Slap** "[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this battle, and K.O. up to 1 of your opponent's Characters with 2000 power or less." Two independent "up to" parts.
- **ST10-016 Gum-Gum Kong Gatling** "[Main] K.O. up to 1 ... 7000 power or less. [Trigger] Up to 1 of your Leader gains +1000 power until the end of your next turn." `untilEndOfYourNextTurn`; from the [Trigger] on the opponent's turn it lasts through your next turn (Q13, tested across both turns).
- **ST10-017 Punk Vise** "[Main] Rest up to 1 of your opponent's Characters with a cost of 2 or less, and add up to 1 DON!! card from your DON!! deck and rest it. [Trigger] Add up to 1 DON!! card ... and set it as active." Two independent parts.
- **ST11-001 Uta (Leader)** "[DON!! x1] [When Attacking] [Once Per Turn] Reveal 1 card from the top of your deck and add up to 1 [FILM] type card to your hand. Then, place the rest at the bottom of your deck." `reveal` of the deck top (both players see it), then a `lookAtTop` of 1 with a {FILM} take and `rest: bottomAnyOrder` (Q1: nothing goes to the bottom when the card is taken). The audit's `ref` filter was not needed.
- **ST11-002 Uta** "[Blocker] [End of Your Turn] You may trash 1 Event from your hand: Set up to 1 of your [FILM] type Characters as active." Optional hand-trash cost (category Event); with no Event in hand, accepting is not legal.
- **ST11-003 Backlight** "[Main] If your Leader is [Uta], choose one: Rest ... / K.O. up to 1 of your opponent's rested Characters with a cost of 5 or less." Effect `if` on the Leader name; `chooseOne` of two modes.
- **ST11-004 New Genesis** "[Main] If your Leader is [Uta], look at 3 cards ... reveal up to 1 [FILM] type card other than [New Genesis] and add it to your hand. Then, place the rest at the bottom ... and set up to 1 of your DON!! cards as active." The DON!! part is inside the Leader condition (R6); set active even when nothing was added (Q2).
- **ST11-005 I'm invincible** "[Main] Set up to 1 of your [Uta] Leader as active. [Trigger] Up to 1 of your Leader or Character cards gains +1000 power during this turn." A Leader filter on the name.

Test notes: a DON!! returned by an opponent's effect during your turn (ST10-007, -011) is planted as an `onOpponentAttack` on the p2 Leader; on the opponent's turn (ST10-014) as a planted [Activate: Main]. ST10-008 is played by a planted effect (see above). The OP05-100 Enel replacement (Q14) is planted on the vanilla card, since OP05-100 is not scripted.

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| QA-ST10 Q1 | ST10-001 | engine/test/cards/ST10-001.test.ts | QA-ST10 Q1: with no opponent Character of 3000 power or less, the Character can still be played |
| QA-ST10 Q2 | ST10-001 | engine/test/cards/ST10-001.test.ts | QA-ST10 Q2: the Character may be left in hand and the opponent Character still moved (and the other way round) |
| QA-ST10 Q3 | ST10-002 | engine/test/cards/ST10-002.test.ts | QA-ST10 Q3: it is an [Activate: Main], so it is not offered outside the Main Phase |
| QA-ST10 Q4 | ST10-002 | engine/test/cards/ST10-002.test.ts | QA-ST10 Q4: "0 DON!! cards on your field" counts the cost area and given DON!! |
| QA-ST10 Q5 | ST10-004 | engine/test/cards/ST10-004.test.ts | QA-ST10 Q5: [Rush] is kept when the opponent no longer has a 5000-power Character |
| QA-ST10 Q6 | ST10-006 | engine/test/cards/ST10-006.test.ts | QA-ST10 Q6: any opponent Character may be K.O.d, not only the one that blocked |
| QA-ST10 Q7 | ST10-006 | engine/test/cards/ST10-006.test.ts | QA-ST10 Q7: K.O.ing the blocker ends the battle without the Counter Step |
| QA-ST10 Q8 | ST10-007 | engine/test/cards/ST10-007.test.ts | QA-ST10 Q8: a DON!! returned by an opponent's effect counts |
| QA-ST10 Q10 | ST10-011 | engine/test/cards/ST10-011.test.ts | QA-ST10 Q10: a DON!! returned by an opponent's effect counts |
| QA-ST10 Q11 | ST10-014 | engine/test/cards/ST10-014.test.ts | QA-ST10 Q11: it works on the opponent's turn too, with a DON!! returned by the opponent's effect |
| QA-ST10 Q12 | ST10-014 | engine/test/cards/ST10-014.test.ts | QA-ST10 Q12: it is mandatory: no "may", the draw happens and exactly 1 card is trashed (the drawn card may be it) |
| QA-ST10 Q13 | ST10-016 | engine/test/cards/ST10-016.test.ts | [Trigger]: +1000 power on your Leader until the end of your next turn (QA-ST10 Q13: through your next turn) |
| QA-ST10 Q14 | ST10-001 | engine/test/cards/ST10-001.test.ts | QA-ST10 Q14: OP05-100 Enel's replacement may answer the move (trash 1 Life instead) |
| QA-ST11 Q1 | ST11-001 | engine/test/cards/ST11-001.test.ts | QA-ST11 Q1: when the {FILM} card is added, nothing goes to the bottom of the deck |
| QA-ST11 Q2 | ST11-004 | engine/test/cards/ST11-004.test.ts | QA-ST11 Q2: even when no card is added, 1 DON!! is still set as active |

(Q9 is ST10-010, already tested and not in this group.)

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| ST-10 | ST10-003 | "[Your Turn] If you have 4 or more Life cards, give this Leader -1000 power." | A permanent on your turn, read continuously (a Life card lost during the turn ends it) | Read once at the start of the turn | engine/test/cards/ST10-003.test.ts |
| ST-10 | ST10-006 | "When your opponent activates a [Blocker]" | Fires with the blocker's own [On Block]; the turn player's ability resolves first, so the blocker may be K.O.'d before its [On Block] | The [On Block] first | engine/test/cards/ST10-006.test.ts |
| ST-10 | ST10-007, ST10-011, ST10-014 | "When a DON!! card on your field is returned to your DON!! deck" | One event per return instruction, own DON!! -N costs included, the opponent's effects too; Wire has no [Your Turn] | One event per DON!! card | engine/test/cards/ST10-007.test.ts, ST10-011.test.ts, ST10-014.test.ts |
| ST-10 | ST10-008, ST10-012 | "DON!! cards on your field" | Cost area plus given DON!! | The cost area only | engine/test/cards/ST10-008.test.ts, ST10-012.test.ts |
| ST-11 | ST11-001 | "Reveal 1 card from the top of your deck and add up to 1 [FILM] type card to your hand. Then, place the rest at the bottom" | The card is shown to both players; a {FILM} card may be left, and then goes to the bottom | A {FILM} card must be taken | engine/test/cards/ST11-001.test.ts |
| ST-11 | ST11-004 | "If your Leader is [Uta], look at ... and set up to 1 of your DON!! cards as active." | The DON!! part is inside the Leader condition | The DON!! part applies with any Leader | engine/test/cards/ST11-004.test.ts |
| ST-10 | ST10-002 | "If you have 0 DON!! cards on your field or 8 or more ..." (no colon) | An effect condition (B3A-R1); with 1 to 7 the engine does not offer the ability (it would do nothing) | An activation condition (same observable result) | engine/test/cards/ST10-002.test.ts |
