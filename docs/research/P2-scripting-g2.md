# P block 2 promos scripting, group 2 of 2: readings

Started 2026-12-19 09:14 EST, finished 2026-12-19 09:32 EST (`date`; 14 cards in about 18 minutes).

Cards: P-057, P-058, P-059, P-060, P-044, P-062, P-063, P-065, P-066, P-067, P-068, P-069, P-073, P-074 (14 cards, all `verified: true`, none left unscripted). Overrides: the 12 cards on the cached official card list (series 569901, 569302, 569801) were compared with it by hand and match the data (P-058, P-073 and P-074 once their `textPatches` typo fixes apply); P-066 and P-067 are not on the cached official pages and rest on their Limitless page (P-108 pattern). No new engine primitive was needed. One line per reading, with the card text.

- **P-057 Fleeting Lullaby** "[Main] If your Leader is [Uta], up to 2 of your opponent's rested Characters with a cost of 4 or less will not become active in your opponent's next Refresh Phase. [Trigger] Activate this card's [Main] effect." `if` Leader name Uta (effect condition, an Event with no colon), then `skipRefresh` on up to 2 rested opposing Characters with cost 4 or less, as OP08-022. QA-PROMO Q27: a chosen Character that is set active again that turn is not rested by it. The [Trigger] activates the [Main], so it checks the Leader too.
- **P-058 Where the Wind Blows** "[Main] If your Leader is [Uta], set all of your {FILM} type Characters as active at the end of this turn. [Trigger] Set all of your {FILM} type Characters as active." `if` Leader Uta, then a `delayed` `endOfThisTurn` `setActive` of every {FILM} Character with no pick, so the selector is read at the end of the turn (QA-PROMO Q28: a {FILM} Character played and rested later that turn is set active too). The [Trigger] has no Leader condition and sets them active at once.
- **P-059 The World's Continuation** "[Counter] If your Leader is [Uta], you may return any number of Characters on your field to the owner's hand. Up to 1 of your Leader or Character cards gains +2000 power during this battle for every returned Character." The choice of Characters (any number, none is the decline) is made with `select` and bound; the +2000 times the bound count goes to up to 1 Leader or Character that is not one of the chosen; then the chosen ones are returned. Not the audit's `move` + `refCount` (see Engine notes).
- **P-060 Tot Musica** "[Main] You may rest 1 of your [Uta] cards: Rest up to 2 of your opponent's DON!! cards." `costOptional` with a `rest` cost on exactly 1 Leader or Character named Uta (QA-PROMO Q29: both count); the effect rests up to 2 active DON!! in the opponent's cost area (DON!! given to their cards are not chosen).
- **P-044 Sabo** "[DON!! x1] If you have 4 or less cards in your hand, this Character gains +2000 power." Permanent: `donGiven: 1` (1 or more) and hand size 4 or less; both turns.
- **P-062 Hody & Hyouzou** "[Activate: Main] [Once Per Turn] Rest up to 1 of your opponent's Characters with a cost of 4 or less and this Character gains +1000 power during this turn. Then, add 1 card from the top of your Life cards to your hand." The text of OP06-034, scripted the same: the +1000 does not depend on a Character being rested; the Life add is mandatory.
- **P-063 Jinbe** "[On Play] Rest up to 1 of your opponent's Characters with a cost of 1 or less." Plain `rest`, "up to 1".
- **P-065 Tony Tony.Chopper** "[When Attacking] If your opponent has a Character with a cost of 0, this Character gains +2000 power until the start of your next turn." Effect `if` over `exists` an opposing cost-0 Character, then `untilStartOfYourNextTurn`; read once when it resolves, the bonus stays when the condition ends (QA-EB01 Q17, same wording on EB01-045).
- **P-066 Boa Hancock** "[Your Turn] If you have 5 or less cards in your hand, all of your {Kuja Pirates} type Characters gain +1000 power." Permanent with `yourTurn` and hand size 5 or less; every {Kuja Pirates} Character of yours, herself included (as EB01-024).
- **P-067 Eustass"Captain"Kid** "If this Character is rested, your opponent cannot attack any card other than the Character [Eustass"Captain"Kid]." Permanent `lockAttackTarget` while this Character is rested, allowed target any of your Characters named [Eustass"Captain"Kid] (as OP17-044). QA-OP17 Q17 (a rested [Captain John] as well: the opponent may attack either) is tested in `engine/test/qa/qa_op17.test.ts` with the real script now (the `withAbilities` stand-in is gone).
- **P-068 Sanji** "[Activate: Main] You may trash this Character: Look at 5 cards from the top of your deck and place them at the top or bottom of the deck in any order." `trashSelf` cost, then `lookAtTop` 5 with `topOrBottomAnyOrder`, as EB03-023.
- **P-069 Koala** "[Activate: Main] [Once Per Turn] Give up to 1 rested DON!! card to your Leader or 1 of your Characters." The text of EB01-007, scripted the same.
- **P-073 Sabo** "[Activate: Main][Once Per Turn] You may add 1 card from the top or bottom of your Life cards to your hand: This Character gains +1000 power during this turn." `lifeToHand` `topOrBottom` cost (not damage, no [Trigger]), as OP10-103; Once Per Turn is spent at activation; with no Life the cost cannot be paid and the ability is not offered.
- **P-074 Portgas.D.Ace** "[Activate: Main] You may return this Character to the owner's hand: Look at 5 cards from the top of your deck and place them at the top or bottom of the deck in any order." Cost `move` self to the hand (as OP08-041), then the same look as P-068; no Once Per Turn, so it can be played and used again.

## Engine notes

- **Suspected bug, P-059 and the audit's R12**: `refCount` of a name bound by a `move` of Characters from the field to the hand is 0 after the move. A returned card gets a new instance id (`CardMoved` `newInstance`), and `refCount` (`engine/src/effects/eval.ts` line 327) counts the bound ids that still exist in `s.cards`. So the audit's "move any number, bind, +2000 x refCount" never gives the bonus. The script binds with `select`, counts first, and moves last (OP06-095's pattern). Same hazard for any script that counts after a field-to-hand or field-to-deck move (OP07-091 moves from the trash and is not affected in its tests).
- Test: the P-059 tests pin the bonus and the offered targets (the chosen Characters are not offered).

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| QA-PROMO Q27 (row 27) | P-057 | engine/test/cards/P-057.test.ts | QA-PROMO Q27: a chosen Character that is set active again that turn is not rested by it |
| QA-PROMO Q28 (row 28) | P-058 | engine/test/cards/P-058.test.ts | QA-PROMO Q28: a {FILM} Character played and rested later this turn is set active too |
| QA-PROMO Q29 (row 29) | P-060 | engine/test/cards/P-060.test.ts | QA-PROMO Q29: the [Uta] may be a Character instead of the Leader |
| QA-OP17 Q17 | P-067 (with OP17-044) | engine/test/qa/qa_op17.test.ts | OP17-044 Captain John > Q17: with a rested [Captain John] and a rested [Eustass"Captain"Kid] the opponent may attack either of them |
| QA-EB01 Q17 (same wording as P-065) | P-065 | engine/test/cards/P-065.test.ts | QA-EB01 Q17 reading: the bonus is kept when the condition ends after it resolved |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| P | P-057 | "will not become active in your opponent's next Refresh Phase" | The cards must be rested and cost 4 or less when it resolves; the mark stays on one that is set active and rested again before the Refresh Phase (Q27 rules only on one left active) | The mark ends when the card becomes active | engine/test/cards/P-057.test.ts |
| P | P-058 | "If your Leader is [Uta], set all ... at the end of this turn" | The Leader condition is read when the Event resolves; the [Trigger] has no Leader condition | The condition is read again at the end of the turn | engine/test/cards/P-058.test.ts |
| P | P-059 | "you may return any number of Characters ... +2000 power ... for every returned Character" | The count is the Characters chosen to return; the bonus cannot go to a chosen Character, since it leaves; returning the attacked Character ends that battle | Only cards that reached the hand count | engine/test/cards/P-059.test.ts |
| P | P-060 | "Rest up to 2 of your opponent's DON!! cards" | Active DON!! in the opponent's cost area; DON!! given to their cards are not chosen | Given DON!! may be chosen | engine/test/cards/P-060.test.ts |
| P | P-065 | "If your opponent has a Character with a cost of 0 ... until the start of your next turn" | Read when it resolves; the +2000 stays when the condition ends (QA-EB01 Q17, same wording, another card) | None | engine/test/cards/P-065.test.ts |
| P | P-067 | "cannot attack any card other than the Character [Eustass"Captain"Kid]" | Any of your Characters with that name, this one included (OP01-051's wording); the Leader cannot be attacked while it holds; read both turns | Only this card | engine/test/cards/P-067.test.ts |
| P | P-068 | "place them at the top or bottom of the deck in any order" | Each card to the end the owner chooses, in any order (as EB03-023); fewer than 5 cards: all of them | One end for all five | engine/test/cards/P-068.test.ts |
| P | P-074 | "place them at the top or bottom of the deck in any order" | As P-068 | One end for all five | engine/test/cards/P-074.test.ts |
