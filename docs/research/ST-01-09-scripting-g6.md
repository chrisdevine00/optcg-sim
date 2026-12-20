# ST-01-09 scripting, group 6 of 9: readings

Started: Sat Dec 19 20:35:21 EST 2026. Finished: END_TIME_PLACEHOLDER.

Cards (22 listed in the brief, which says 25): P-011, ST09-004, ST09-005, ST09-007, ST09-008, ST09-009, ST09-010, ST09-012, ST09-014, ST09-015, P-001, P-002, P-003, P-004, P-005, P-006, P-007, P-008, P-009, P-010, P-013, P-014. All 22 scripted and tested. P-011 and P-002 already had `verified: true` overrides (kept); the other 20 got one, read by hand against the official card list (P cards: series 569901, cached `.cache/track-b/official/569901.json`; ST-09: series 569009 read with a web reader) on 2026-12-18 (the keyword fields are the printed ones: [Blocker] for ST09-007 and P-014, none for the rest, since P-001, P-003, P-004 and P-005 only grant keywords). Every name, category, cost, power, counter, color, attribute, type, text and [Trigger] matched the data. No gap, no engine primitive missing.

- **P-011 Uta (Leader)** "[Activate: Main] [Once Per Turn] (1): Up to 1 of your Characters with no base effect gains +2000 power during this turn." EB03-009's `hasBaseEffect: false` over your Characters with a `restDon: 1` cost and `oncePerTurn`; printed text decides (QA-PROMO Q9: a [Trigger]-only Character has a base effect and is not a target; Q10: a Counter-value-only one has none; Q11: a power boost does not change it; Q12: a negated Character with a base effect still has one). The Leader itself is never a candidate.
- **ST09-004 Kaido** "[DON!! x1] If you have 2 or less Life cards, this Character cannot be K.O.'d in battle." OP02-100's `cannotBeKOd` cause battle behind `donGiven: 1` and `cmp life you <= 2`, both read live; effects can still K.O. it.
- **ST09-005 Kouzuki Oden** "[DON!! x1] This Character gains [Double Attack]. [On K.O.] You may trash 2 cards from your hand: Add up to 1 card from the top of your deck to the top of your Life cards." Two abilities: OP10-094's grant, and an `onKO` with a `trash exactly 2` cost then OP03-118's `deckTop` to Life top face-down ("up to 1" may add nothing). The cost cannot be accepted with fewer than 2 cards in hand.
- **ST09-007 Shinobu** "[Blocker] [On Block] You may add 1 card from the top or bottom of your Life cards to your hand: This Character gains +4000 power during this battle." `keywords: ['Blocker']`; `onBlock` with P-073's `lifeToHand topOrBottom` cost and a battle-long +4000 on itself. Adding to the hand is not damage (no [Trigger]).
- **ST09-008 Shimotsuki Ushimaru** "[DON!! x1] [When Attacking] You may add 1 card from the top or bottom of your Life cards to your hand: Play up to 1 yellow {Land of Wano} type Character card with a cost of 4 or less from your hand." OP09-103's play with filter Character, color Yellow, exact type Land of Wano, cost <= 4, `upTo: 1`, after the Life cost (QA-ST09 Q3: the card just taken may be played). The pick is on public facts (color, type, cost) only.
- **ST09-009 Fugetsu Omusubi** "[Trigger] K.O. up to 1 of your opponent's Characters with a cost of 1 or less and add this card to your hand." OP12-109's script (QA-ST09 Q4: adding is mandatory, not conditioned on the K.O.).
- **ST09-010 Portgas.D.Ace** "[Once Per Turn] If this Character would be K.O.'d, you may trash 1 card from the top or bottom of your Life cards instead." ST20-002's replacement with no `cause` (battle or effect) and `instead: trashLife { n: 1, from: 'topOrBottom' }`; `oncePerTurn`; the Life card is a payload (not damage, no [Trigger]); QA-ST09 Q5: with 0 Life the replacement is not offered.
- **ST09-012 Yamato** "[When Attacking] You may add 1 card from the top or bottom of your Life cards to your hand: This Character gains +2000 power until the start of your next turn." `lifeToHand topOrBottom` cost, +2000 with duration `untilStartOfYourNextTurn` (OP02-004's duration): it outlasts the battle and the opponent's turn.
- **ST09-014 Narikabura Arrow** "[Counter] If you have 2 or less Life cards, give up to 1 of your opponent's Leader or Character cards -3000 power during this turn. [Trigger] You may trash 2 cards from your hand: Add up to 1 card from the top of your deck to the top of your Life cards." The "If" has no cost colon before it, so it is an effect `if` read when the [Counter] resolves (OP03-118's shape for the rest): with 3 or more Life the Event is spent and nothing happens. The [Trigger] is OP03-118's.
- **ST09-015 Thunder Bagua** "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then, if you have 2 or less Life cards, add up to 1 of your opponent's Characters with a cost of 3 or less to the top or bottom of the owner's Life cards face-up. [Trigger] Draw 1 card." ST29-017's counter with EB02-057's move (`topOrBottom`, `faceUp`): the controller picks the end, the card goes to its owner's (the opponent's) Life; "then, if" is its own condition (the +4000 may be skipped and the move still happens); "up to 1" may be empty.
- **P-001 Monkey.D.Luffy** "[DON!! x2] This Character gains [Rush]." OP08-013's script (QA-PROMO Q1: an attack made on the turn it was played goes on if the DON!! leave).
- **P-002 I Smell Adventure!!!** "[Main] Return all cards in your hand to your deck and shuffle your deck. Then, draw cards equal to the number you returned to your deck. [Trigger] Activate this card's [Main] effect." OP04-048's move and `refCount` draw as an Event [Main]; the Trigger is ST03-015's `activate main of self`. The Event is not in the hand when it resolves (QA-PROMO Q2: with no other card none is returned and none drawn; the deck is still shuffled, as OP04-048).
- **P-003 Eustass"Captain"Kid** "[DON!! x2] This Character gains [Double Attack]." OP10-094's form with `donGiven: 2`.
- **P-004 Crocodile** "[DON!! x1] This Character gains [Blocker]." OP14-011's form with `donGiven: 1` (QA-PROMO Q3: after a block the new target stays if the DON!! leave).
- **P-005 Kaido** "[Activate: Main] DON!! -2: This Character gains [Banish] during this turn." `donMinus: 2` cost, a `thisTurn` [Banish] grant on itself, no once per turn (QA-PROMO Q4).
- **P-006 Monkey.D.Luffy** "[DON!! x2][Your Turn] This Character gains +2000 power." OP16-027's form with `donGiven: 2` and `yourTurn`.
- **P-007 Monkey.D.Luffy** "[DON!! x1] This Character cannot be K.O.'d in battle by "Strike" attribute Leaders or Characters." P-054's `cannotBeKOd` cause battle `by attribute Strike` with `donGiven: 1` (QA-PROMO Q5: other attributes and effects still K.O. it).
- **P-008 Yamato** "[Activate: Main] You may rest this Character: Rest 1 of your opponent's Characters with a cost of 2 or less." `restSelf` cost, `rest` with `pick: exactly 1` over the opponent's Characters with current cost <= 2 (OP04-022's form; QA-PROMO Q6: activatable with no target). With one candidate it is rested at once, with several the player picks.
- **P-009 Trafalgar Law** "[On Play] If your opponent has 6 or more cards in their hand, your opponent adds 1 card from their Life area to their hand." An effect `if` on `cmp hand opponent >= 6` (OP09-087's public-count condition), then `move lifeTop owner opponent exactly 1` to hand (EB03-053's move, not damage, no [Trigger]). QA-PROMO Q7: no win at 0 Life; Q8: mandatory. Audit R7 (logged below).
- **P-010 Kaido** "[End of Your Turn] Add 1 DON!! card from your DON!! deck and set it as active." `endOfYourTurn` with `addDon { n: 1, state: 'active' }` (no `upTo`); with an empty DON!! deck nothing is added.
- **P-013 Gordon** "[Activate: Main] You may place this Character at the bottom of the owner's deck: Give up to 1 of your opponent's Characters -3000 power during this turn." OP06-016's script (QA-PROMO Q13: the cost may be paid with no Character chosen).
- **P-014 Koby** "[Blocker] [Trigger] Play this card." OP07-008's script, `keywords: ['Blocker']`.

Stand-ins: P-011, P-006, P-003, ST09-007, ST09-009, ST09-014, ST09-015, P-013, P-014, P-001 are named in other tests (the audit's list: 18 non-test and test files named them). The full `engine/test`, `ai/test` and `app/test` suites were run after scripting (results in the report); see the end of this file for any file changed.

Hidden-zone gates: none. P-009 reads the opponent's hand size (public); every other condition reads Life counts, DON!! given or the field. The prompts that touch the deck or Life (the [Trigger] and [On K.O.] deck-to-Life moves) are "up to 1" at max 0, not gated on the deck.

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| QA-ST09 Q3 | ST09-008 | engine/test/cards/ST09-008.test.ts | "QA-ST09 Q3: the card just added from Life may be the one played" |
| QA-ST09 Q4 | ST09-009 | engine/test/cards/ST09-009.test.ts | "QA-ST09 Q4: the card is added to the hand (the Trigger is activated, it cannot be left in Life or trashed)" |
| QA-ST09 Q5 | ST09-010 | engine/test/cards/ST09-010.test.ts | "QA-ST09 Q5: with no Life cards the replacement is not offered and Ace is K.O.'d" |
| QA-PROMO Q1 | P-001 | engine/test/cards/P-001.test.ts | "QA-PROMO Q1: an attack on the turn it was played goes on after the DON!! are returned" |
| QA-PROMO Q2 | P-002 | engine/test/cards/P-002.test.ts | "QA-PROMO Q2: with no other card in hand none is returned and none is drawn" |
| QA-PROMO Q3 | P-004 | engine/test/cards/P-004.test.ts | "QA-PROMO Q3: after blocking, the target stays Crocodile when its DON!! leave" |
| QA-PROMO Q4 | P-005 | engine/test/cards/P-005.test.ts | "QA-PROMO Q4: may be activated again in the same turn (no [Once Per Turn])" |
| QA-PROMO Q5 | P-007 | engine/test/cards/P-007.test.ts | "QA-PROMO Q5: a Character without <Strike> can K.O. it in battle" |
| QA-PROMO Q6 | P-008 | engine/test/cards/P-008.test.ts | "QA-PROMO Q6: may be activated (and Yamato rested) when the opponent has no Character with a cost of 2 or less" |
| QA-PROMO Q7 | P-009 | engine/test/cards/P-009.test.ts | "QA-PROMO Q7: with no Life cards nothing is added and nobody wins" |
| QA-PROMO Q8 | P-009 | engine/test/cards/P-009.test.ts | "QA-PROMO Q8: mandatory with 6 or more cards (no choice is offered to anyone)" |
| QA-PROMO Q9 | P-011 | engine/test/cards/P-011.test.ts | "QA-PROMO Q9: a Character with only a [Trigger] and no card text has a base effect (not a target)" |
| QA-PROMO Q10 | P-011 | engine/test/cards/P-011.test.ts | "QA-PROMO Q10: a Character with only a Counter value and no card text is a target" |
| QA-PROMO Q11 | P-011 | engine/test/cards/P-011.test.ts | "QA-PROMO Q11: a Character already powered by another effect still has no base effect" |
| QA-PROMO Q12 | P-011 | engine/test/cards/P-011.test.ts | "QA-PROMO Q12: negating a Character with a base effect does not make it a target" |
| QA-PROMO Q13 | P-013 | engine/test/cards/P-013.test.ts | "QA-PROMO Q13: the cost may be paid with no Character of the opponent chosen (or on the field)" |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| P | P-009 Trafalgar Law | "your opponent adds 1 card from their Life area to their hand" | The top Life card, not damage (no [Trigger]); mandatory with 6 or more cards (audit R7, QA-PROMO Q8) | The opponent picks which Life card | engine/test/cards/P-009.test.ts |
| P | P-008 Yamato | "Rest 1 of your opponent's Characters with a cost of 2 or less" | Exactly 1, not "up to 1": with a candidate one must be rested (none: nothing, QA-PROMO Q6) | "Up to 1" (the player may rest none) | engine/test/cards/P-008.test.ts |
| P | P-010 Kaido | "Add 1 DON!! card from your DON!! deck and set it as active" | Exactly 1 (no prompt); nothing when the DON!! deck is empty | "Up to 1" with a prompt | engine/test/cards/P-010.test.ts |
| ST-09 | ST09-014 Narikabura Arrow | "[Counter] If you have 2 or less Life cards, give up to 1 ... -3000" | Colon-less "If" is an effect `if` read when the Counter resolves; the Event is used and spent when it fails (DECISIONS 2026-11-24) | An activation condition (the Counter is not usable above 2 Life) | engine/test/cards/ST09-014.test.ts |
| ST-09 | ST09-015 Thunder Bagua | "Then, if you have 2 or less Life cards, add up to 1 of your opponent's Characters ..." | A separate condition read after the +4000 (which changes no count); the move happens even when the +4000 went to nobody | Conditioned on the +4000 having been given | engine/test/cards/ST09-015.test.ts |
| ST-09 | ST09-010 Portgas.D.Ace | "If this Character would be K.O.'d, you may trash 1 card from the top or bottom of your Life cards instead" | Any cause (battle or effect); the end is chosen before seeing the card; [Once Per Turn] limits the replacement to one use a turn | Effect K.O.s only | engine/test/cards/ST09-010.test.ts |
