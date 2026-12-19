# OP-01 scripting, group 1 of 5: readings

Started: Sat Dec 19 16:25:22 EST 2026. Finished: Sat Dec 19 17:33:39 EST 2026.

Cards (20, all `verified: true`, none left unscripted): OP01-001, 002, 003, 031, 060, 061, 062, 091, 004, 005, 006, 007, 008, 009, 011, 013, 014, 015, 017, 019. Text of every card checked by hand against the Limitless OP-01 text page (2026-12-18) and the audit's official-list read; no text differs from `cards/data`. OP01-014 and OP01-019 carry the printed `Blocker` keyword in their override and script. No gap, no engine primitive missing. One line per reading, with the card text.

- **OP01-001 Roronoa Zoro (Leader)** "[DON!! x1] [Your Turn] All of your Characters gain +1000 power." A permanent on `donGiven: 1` and your turn; Characters only (not the Leader), later-played Characters included (QA Q1, Q2).
- **OP01-002 Trafalgar Law (Leader)** "[Activate: Main] [Once Per Turn] (2): If you have 5 Characters, return 1 of your Characters to the owner's hand. Then, play up to 1 Character with a cost of 5 or less from your hand that is a different color than the returned Character." Colon-less "If" is an effect `if` (DECISIONS 2026-11-24): the ability is offered and spent with fewer than 5. Exactly 5, read at resolution; the return is mandatory; "different color" shares no color with the returned card (EB01-020's `sharesColorWith`); the play is "up to 1" (asked at max 0).
- **OP01-003 Monkey.D.Luffy (Leader)** "[Activate: Main] [Once Per Turn] (4): Set up to 1 of your "Supernovas" or "Straw Hat Crew" type Character cards with a cost of 5 or less as active. It gains +1000 power during this turn." The chosen card (bound) gains +1000 even if it was already active; nobody chosen, nothing.
- **OP01-031 Kouzuki Oden (Leader)** "[Activate: Main] [Once Per Turn] You can trash 1 "Land of Wano" type card from your hand: Set up to 2 of your DON!! cards as active." Hand-trash cost of exactly 1 (not offered without a {Land of Wano} card in hand); then the engine's count prompt (0 to 2, as many as are rested).
- **OP01-060 Donquixote Doflamingo (Leader)** "[DON!! x2] [When Attacking] (1): Reveal 1 card from the top of your deck. If that card is a ... Character card with a cost of 4 or less, you may play that card rested." Cost paid before the reveal; the reveal is public so the play prompt is no hidden gate; an unplayed card stays on top of the deck (QA Q43), unlike OP07-048 there is no "place the rest" step.
- **OP01-061 Kaido (Leader)** "[DON!! x1] [Your Turn] [Once Per Turn] When your opponent's Character is K.O.'d, add up to 1 DON!! card from your DON!! deck and set it as active." `koed` watcher with `owner: 'opponent'`, `donGiven` and your turn as ability conditions, Once Per Turn; any cause of K.O. (QA Q44: the DON!! condition is read at the K.O.).
- **OP01-062 Crocodile (Leader)** "[DON!! x1] When you activate an Event, you may draw 1 card if you have 4 or less cards in your hand and haven't drawn a card using this Leader's effect during this turn." An optional `eventActivated` auto, Once Per Turn, hand size `<= 4` as an ability condition read after the Event resolved (QA Q45, Q46, Q48); a [Trigger] is not an activation (Q47); a declined draw does not spend the Once Per Turn (DECISIONS R5).
- **OP01-091 King (Leader)** "[Your Turn] If you have 10 DON!! cards on your field, give all of your opponent's Characters −1000 power." A permanent on your turn with `donOnField >= 10` (given DON!! count, QA Q74); the opposing Leader is untouched.
- **OP01-004 Usopp** "[DON!! x1] [Your Turn] [Once Per Turn] Draw 1 card when your opponent activates an Event." `eventActivated` by the opponent, mandatory (Q6), after the Event resolved (Q7), so Usopp removed by it draws nothing (Q4); a [Trigger] is not an activation (Q5).
- **OP01-005 Uta** "[On Play] Add up to 1 red Character card other than [Uta] with a cost of 3 or less from your trash to your hand." Trash is public, so the pick is asked whenever; inclusive at cost 3.
- **OP01-006 Otama** "[On Play] Give up to 1 of your opponent's Characters −2000 power during this turn." Characters only; lasts the turn.
- **OP01-007 Caribou** "[On K.O.] K.O. up to 1 of your opponent's Characters with 4000 power or less." Current power; any cause of K.O.
- **OP01-008 Cavendish** "[On Play] You may add 1 card from your Life area to your hand: This Character gains [Rush] during this turn." Reading (audit R6): the top Life card; not damage, so no [Trigger]; not payable with 0 Life.
- **OP01-009 Carrot** "[Trigger] Play this card." Trigger only (OP02-104's shape).
- **OP01-011 Gordon** "[On Play] You may place 1 card from your hand at the bottom of your deck: Draw 1 card." Cost `move` of exactly 1 hand card to the deck bottom; with an empty hand the cost cannot be paid (QA Q8).
- **OP01-013 Sanji** "[Activate: Main] [Once Per Turn] You may add 1 card from your Life area to your hand: This Character gains +2000 power during this turn. Then, give this Character up to 2 rested DON!! cards." Top Life card (R6); `giveDon` `each` `upTo` on `isSelf`: 0 to 2, as many as are rested; given DON!! add +1000 each on your turn.
- **OP01-014 Jinbe** "[Blocker] ... [DON!! x1] [On Block] Play up to 1 red Character card with a cost of 2 or less from your hand." The pick is asked at max 0 when the hand holds no match (no hidden gate); with 5 Characters the rule trash applies (QA Q10).
- **OP01-015 Tony Tony.Chopper** "[DON!! x1] [When Attacking] You may trash 1 card from your hand: Add up to 1 "Straw Hat Crew" type Character card other than [Tony Tony.Chopper] with a cost of 4 or less from your trash to your hand." The trashed card is in the trash when the effect resolves and may be the one added.
- **OP01-017 Nico Robin** "[DON!! x1] [When Attacking] K.O. up to 1 of your opponent's Characters with 3000 power or less." Current power.
- **OP01-019 Bartolomeo** "[Blocker] [DON!! x2] [Opponent's Turn] This Character gains +3000 power." A permanent on `donGiven: 2` and the opponent's turn (given DON!! themselves add power only on your own turn).

Stand-ins: see the report; the full engine, ai and app suites were run after scripting and every file that broke is listed below.

## Stand-in test files

No existing test changed. The whole engine, ai and app suites (`npx vitest run engine/test ai/test app/test`, 43680 tests) ran after the 20 scripts were in: the only failure is `engine/test/qa-ledger.test.ts` for `qa_op01.json` ("the card is scripted now; check this ruling", 17 rows of this group), which the lead fills from the Q&A coverage table below. No test needed `withAbilities` or a new stand-in. `cards/test/measure.test.ts` also fails until the lead runs `npm run cards:measure`.

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| Q1 | OP01-001 | engine/test/cards/OP01-001.test.ts | QA-OP01 Q1: with 2 DON!! given it is still +1000 |
| Q2 | OP01-001 | engine/test/cards/OP01-001.test.ts | QA-OP01 Q2: a Character played later gains it too |
| Q3 | OP01-003 | engine/test/cards/OP01-003.test.ts | QA-OP01 Q3: a Character set as active by this effect can attack again |
| Q4 | OP01-004 | engine/test/cards/OP01-004.test.ts | QA-OP01 Q4: if an opponent Event removes Usopp from the field, nothing is drawn (it fires after the Event resolved) |
| Q5 | OP01-004 | engine/test/cards/OP01-004.test.ts | QA-OP01 Q5: an Event's [Trigger] is not an activation: no draw |
| Q6 | OP01-004 | engine/test/cards/OP01-004.test.ts | [DON!! x1] [Your Turn]: draws 1 card when your opponent activates an Event (QA-OP01 Q6: mandatory, no prompt; Q7: after the Event resolved) |
| Q7 | OP01-004 | engine/test/cards/OP01-004.test.ts | the same test, and the Q4 test |
| Q8 | OP01-011 | engine/test/cards/OP01-011.test.ts | QA-OP01 Q8: with an empty hand the cost cannot be paid, so nothing is drawn |
| Q9 | OP01-014 | engine/test/cards/OP01-014.test.ts | QA-OP01 Q9: with nothing to play the [Blocker] works and the effect does nothing |
| Q10 | OP01-014 | engine/test/cards/OP01-014.test.ts | QA-OP01 Q10: with 5 Characters the played Character forces a rule trash of one of them |
| Q43 | OP01-060 | engine/test/cards/OP01-060.test.ts | the play may be declined: QA-OP01 Q43, the card stays on top of the deck |
| Q44 | OP01-061 | engine/test/cards/OP01-061.test.ts | does not fire on the opponent's turn (QA-OP01 Q44: the condition is read at the K.O.) |
| Q45 | OP01-062 | engine/test/cards/OP01-062.test.ts | QA-OP01 Q45: read after the Event resolved: with 6 cards, ... and with 5 cards, ... |
| Q46 | OP01-062 | engine/test/cards/OP01-062.test.ts | QA-OP01 Q46: the hand is read after the Event resolved: an Event that draws back to 5 allows no draw |
| Q47 | OP01-062 | engine/test/cards/OP01-062.test.ts | QA-OP01 Q47: activating an Event's [Trigger] is not activating an Event: no draw offered |
| Q48 | OP01-062 | engine/test/cards/OP01-062.test.ts | the Q45 and Q46 tests (the hand is read after the Event resolved) |
| Q74 | OP01-091 | engine/test/cards/OP01-091.test.ts | QA-OP01 Q74: DON!! given to cards count as on your field |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-01 | OP01-002 | "return 1 of your Characters to the owner's hand. Then, play ... a different color than the returned Character" | Exactly 5 Characters at resolution; return mandatory; different color = shares no color with the returned card | "different" = not the identical color set | engine/test/cards/OP01-002.test.ts |
| OP-01 | OP01-003 | "Set up to 1 ... as active. It gains +1000 power" | The chosen Character gains +1000 even if already active | Only a Character that actually became active | engine/test/cards/OP01-003.test.ts |
| OP-01 | OP01-061 | "[DON!! x1] [Your Turn] [Once Per Turn] When your opponent's Character is K.O.'d" | Any cause of K.O.; the DON!! condition is read at the K.O. | Only K.O.s by your effects | engine/test/cards/OP01-061.test.ts |
| OP-01 | OP01-062 | "you may draw 1 card if you have 4 or less cards in your hand and haven't drawn a card using this Leader's effect" | Optional auto, hand read after the Event resolved; only a draw spends the Once Per Turn | Hand size read when the Event is activated | engine/test/cards/OP01-062.test.ts |
| OP-01 | OP01-008, OP01-013 | "add 1 card from your Life area to your hand" | The top Life card | Any Life card | engine/test/cards/OP01-008.test.ts |
| OP-01 | OP01-013 | "give this Character up to 2 rested DON!! cards" | 0 to 2 rested DON!! from the cost area, as many as are rested | none | engine/test/cards/OP01-013.test.ts |
