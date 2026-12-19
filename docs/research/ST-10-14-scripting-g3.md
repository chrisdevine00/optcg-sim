# ST-10 to ST-14 scripting, group 3 of 6: readings (ST-13 without the gap cards)

Start 2026-12-18 22:46 EST, end 2026-12-18 23:00 EST (about 14 minutes for 12 cards).

Cards (12, all `verified: true` already, all scripted): ST13-001, -006, -007, -010, -011, -012, -013, -014, -015, -017, -018, -019. Overrides were all `verified: true` with printed keywords (ST13-006 Blocker); no text change, so no `cards:update`. No engine primitive was missing; no `DECK_RULES` entry is needed. Tests: `engine/test/cards/ST13-<NNN>.test.ts` (68 author tests), plus `helpers-st13-look.ts` (the look-at-5 tests shared by ST13-013 and ST13-019).

- **ST13-001 Sabo (Leader)** "[DON!! x1][Activate: Main][Once Per Turn] You may add 1 of your Characters with a cost of 3 or more and 7000 power or more to the top of your Life cards face-up: Up to 1 of your Characters gains +2000 power until the start of your next turn." The audit's R8: the Character move is a `move` cost to Life top face-up (`fieldCost`, cause `cost`; its given DON!! return rested); the activation is the choice (no `costOptional`, as OP10-022); the power filter is current power (QA-ST13 Q1); the +2000 is on Characters only, any, "up to 1" may be declined.
- **ST13-006 Curly.Dadan** "[On Play] Play up to 1 each of [Sabo], [Portgas.D.Ace], and [Monkey.D.Luffy] with a cost of 2 from your hand." R13: three `play` steps in the order written, each up to 1, printed cost exactly 2.
- **ST13-007 Sabo, ST13-010 Portgas.D.Ace, ST13-014 Monkey.D.Luffy** "[Activate: Main] You may trash this Character: Reveal 1 card from the top of your Life cards. If that card is a [Sabo] with a cost of 5, you may play that card. If you do, up to 1 of your Leader gains +2000 power until the end of your opponent's next turn." R14, as OP10-022: `trashSelf` cost, `reveal` lifeTop bound, an effect `if` on the revealed card (name and cost exactly 5), a `may` play, `ifDid` the Leader power. A card not played stays on top, face-down. With an empty Life area only the trash happens.
- **ST13-011 Portgas.D.Ace** "[On Play] If you have 2 or less Life cards, this Character gains [Rush]." R16: `thisTurn`; QA Q10 (Rush kept when the Life count rises) tested.
- **ST13-012 Makino** "[On Play] You may add 1 card from the top or bottom of your Life cards to your hand: Look at all of your Life cards and place them back in your Life area in any order." As OP10-103's cost and OP13-105's look (G64); QA Q11 (face states kept) tested. QA Q4 (with ST13-003 as the Leader the face-up card goes to the deck bottom, the cost is not paid, nothing happens) needs the ST-10-14-G1 wave: the planted test belongs to that wave and uses this card.
- **ST13-013 Monkey.D.Garp / ST13-019 The Three Brothers' Bond** "Look at 5 cards from the top of your deck; reveal up to 1 [Sabo], [Portgas.D.Ace], or [Monkey.D.Luffy] with a cost of 5 or less and add it to your hand. Then, place the rest at the bottom of your deck in any order." `lookAtTop` with an `any` of the three names and `cost lte 5`; the names are not restricted by category. ST13-019's [Trigger] "Activate this card's [Main] effect" is `activate` of `main` (OP18-058 shape).
- **ST13-015 Monkey.D.Luffy** "[Activate: Main][Once Per Turn] This Character gains +2000 power until the start of your next turn. Then, if you have 1 or more Life cards, draw 1 card and trash 1 card from the top of your Life cards." R17: draw and Life trash both inside the condition; the Life trash is a plain move to the trash (not damage, no [Trigger]).
- **ST13-017 Flame Dragon King / ST13-018 Gum-Gum Jet Spear** [Counter] +4000 / +2000 during this battle to up to 1 Leader or Character, then (017) look at all your Life and reorder (Q13 tested) or (018) draw 1 if you have 0 Life. [Trigger] "You may add 1 card from the top or bottom of your Life cards to your hand: Add up to 1 card from your hand to the top of your Life cards." R18: the cost reads the Life left after this card left it. The engine does not offer the [Trigger] activation at all when the cost cannot be paid (no Life left): tested as "not legal, the card goes to the hand". The card added goes face-down.

## Q&A coverage

| Q | Card | Test file | Test name |
|---|---|---|---|
| QA-ST13 Q1 | ST13-001 | engine/test/cards/ST13-001.test.ts | QA-ST13 Q1: a Character whose power was raised to 7000 by a DON!! card qualifies, and its DON!! returns rested |
| QA-ST13 Q4 | ST13-012 (with ST13-003) | not yet (needs ST13-003 and ST-10-14-G1) | the wave's planted test; ST13-012's own cost behaviour is in engine/test/cards/ST13-012.test.ts |
| QA-ST13 Q10 | ST13-011 | engine/test/cards/ST13-011.test.ts | QA-ST13 Q10: [Rush] is kept when the Life count rises to 3 afterwards |
| QA-ST13 Q11 | ST13-012 | engine/test/cards/ST13-012.test.ts | QA-ST13 Q11: face-up Life cards go back face-up and face-down ones face-down |
| QA-ST13 Q13 | ST13-017 | engine/test/cards/ST13-017.test.ts | QA-ST13 Q13: face-up Life cards go back face-up, face-down ones face-down |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
|---|---|---|---|---|---|
| ST-13 | ST13-006 | "Play up to 1 each of [Sabo], [Portgas.D.Ace], and [Monkey.D.Luffy] with a cost of 2 from your hand" | Three plays in the order written, [On Play]s after the third; cost is the printed cost | One simultaneous play | engine/test/cards/ST13-006.test.ts |
| ST-13 | ST13-011 | "this Character gains [Rush]" (no duration) | Granted for this turn | Indefinitely (plays the same) | engine/test/cards/ST13-011.test.ts |
| ST-13 | ST13-015 | "draw 1 card and trash 1 card from the top of your Life cards" | Both inside the "1 or more Life cards" condition; the trash is not damage | None | engine/test/cards/ST13-015.test.ts |
| ST-13 | ST13-017, ST13-018 | [Trigger] "You may add 1 card from the top or bottom of your Life cards to your hand: Add up to 1 card from your hand to the top of your Life cards." | The cost reads the Life left after this card left it; unpayable at 0 Life (not activatable); the card goes face-down | Counting this card as still in Life | engine/test/cards/ST13-017.test.ts |
