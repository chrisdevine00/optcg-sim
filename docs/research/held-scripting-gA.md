# Held cards, group A (Task 16): readings

Started: Mon Dec 21 13:40:44 EST 2026. Ended: see the last line.
Cards (11, all `verified: true`, none left unscripted): OP13-079, OP14-103, OP13-084, OP14-094, PRB02-017, EB03-034, EB04-048, EB05-031, OP10-010, OP11-031, ST15-005. No new engine primitive was needed.

**For the lead (engine edits I may not make):** `engine/src/defs.ts` `DECK_RULES` needs
`// OP13-079 Imu: "you cannot include Events with a cost of 2 or more in your deck".`
`'OP13-079': [{ deckRestriction: { all: [{ category: ['Event'] }, { cost: { gte: 2 } }] } }],`
(the same clause as the script's `rules`). I also made a one-line change in `cards/src/optional-cost.ts` (`unitFor`): a `startOfGame` auto is matched to the printed "... and at the start of the game, ..." unit, since Imu's text has no tag (no script used `startOfGame` before; `cards/test/optional-cost.test.ts` failed with "no text unit found" without it).

## Readings

- **OP13-079 Imu** "Under the rules of this game, you cannot include Events with a cost of 2 or more in your deck and at the start of the game, play up to 1 {Mary Geoise} type Stage card from your deck." `rules.deckRestriction` on printed cost of Events (the forbidden filter, as OP12-001); `startOfGame` auto: a free `play` of up to 1 {Mary Geoise} Stage from the deck (asked on public facts), then `shuffleDeck` (QA-OP13 Q25). "[Activate: Main] [Once Per Turn] You may trash 1 of your {Celestial Dragons} type Characters or 1 card from your hand: Draw 1 card." A `oneOf` cost (G19), only a payable half offered; the hand card may be any card (Q28).
- **OP14-103 Gloriosa** [On Play] as OP06-106 (Life to hand as the cost, then up to 1 card from hand to the top of Life; the card just added may be the one placed back); [Trigger] play this card as OP07-008.
- **OP13-084 Ju Peter** "If you have 7 or more cards in your trash, ... cannot be removed ..." a permanent read live (as OP15-118). "[Your Turn] If you have 10 or more ..., set the base power of all of your {Five Elders} type Characters to 7000." a permanent with `yourTurn`, on every {Five Elders} Character of yours, this one included (R4); Q30: OP13-082's 12000 becomes 7000.
- **OP14-094 Mr.5(Gem)** [Blocker]; "[On Play] If there is a Character with a cost of 0 or with a cost of 8 or more, draw 2 cards and trash 1 card from your hand." As EB03-046: any Character on either side, this one included, current cost; draw and trash are one sequence inside the guard, exactly 1 trashed, a drawn card allowed.
- **PRB02-017 Boa Hancock** "[On Play] You may trash 1 card with a [Trigger] from your hand: Your opponent's rested Leader or up to 1 of your opponent's Characters other than [Monkey.D.Luffy] cannot attack until the end of your opponent's next End Phase." One selector over the opponent's Leader and Characters, up to 1: the Leader only when rested, a Character when not named Monkey.D.Luffy (active Characters allowed, QA-PRB02 Q10); `untilEndOfOpponentsNextTurn`. [Trigger] K.O. up to 1 of the opponent's Characters with a cost of 4 or less.
- **EB03-034 Linlin** "[On Play] Draw 1 card and place 1 card from your hand at the top of your deck. Then, add up to 1 DON!! card ... set it as active." Mandatory placement, exactly 1, a drawn card allowed (as ST17-001); the DON!! count is "up to". "[On K.O.] DON!! −1: Add up to 1 card from the top of your deck to the top of your Life cards." As OP03-102; the engine asks a yes/no for the single deck-top candidate.
- **EB04-048 Rob Lucci** "If your Leader's type includes "CP", this Character gains +1000 power and +2 cost for every 5 cards in your trash." Permanent, `typeIncludes: 'CP'` on the Leader, `div` floor per full 5, live (as OP06-085). "[On Play] You may trash 1 of your Characters: Draw 1 card." As OP07-085; Lucci himself may be the cost (QA-OP07 Q20).
- **EB05-031 Reiju** "[On Play] DON!! −1: If your Leader has the {The Vinsmoke Family} type, trash 10 cards from the top of your deck." The DON!! −1 is paid whatever the Leader; the check is inside the effect (R1). "[Activate: Main] You may trash this Character: If your opponent has a Character with 8000 base power or more, add up to 4 DON!! cards as active." The If follows the cost colon: Reiju is trashed and nothing is added without such a Character; the 4 is "up to" (the engine's count prompt). Base power.
- **OP10-010 Chadros.Higelyges (Brownbeard)** "[When Attacking] If you have 1 or less Characters with 6000 power or more, this Character gains +1000 power during this turn." Colon-less If inside the effect; current power (DON!! included), counts itself (QA-OP10 Q5).
- **OP11-031 Jinbe** "[On Play] If your Leader has the "Fish-Man" or "Merfolk" type, rest up to 1 ... cost of 5 or less." As OP07-032. "[Activate: Main] [Once Per Turn] Up to 1 of your "Fish-Man" or "Merfolk" type Characters can attack Characters on the turn in which it is played." A timed `grant` of [Rush: Character] on a Character on the field when it resolves (R6, as ST04-003); quoted types are the exact types.
- **ST15-005 Portgas.D.Ace** "If your Leader's type includes "Whitebeard Pirates", this Character gains [Rush]." Permanent `typeIncludes`. "[Once Per Turn] If this Character would be removed from the field by your opponent's effect, you may give this Character −2000 power during this turn instead." As PRB02-002. Counter 1000 (data).

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| QA-OP13 Q25 | OP13-079 | engine/test/cards/OP13-079.test.ts | QA-OP13 Q25: after choosing who goes first and before the opening hand, plays up to 1 {Mary Geoise} Stage from the deck, then shuffles |
| QA-OP13 Q26 | OP13-079 | engine/test/cards/OP13-079.test.ts | QA-OP13 Q26 (chooser goes first, both players agree): the Stage of the player going first is played first (the chooser-goes-second order is RL-30's @ruling-conflict, not asserted here) |
| QA-OP13 Q27 | OP13-079 | engine/test/cards/OP13-079.test.ts | QA-OP13 Q27: the "?" attribute is none of Slash, Strike, Ranged, Special or Wisdom |
| QA-OP13 Q28 | OP13-079 | engine/test/cards/OP13-079.test.ts | QA-OP13 Q28: trashes any card from the hand (not only {Celestial Dragons}) and draws 1 |
| QA-OP13 Q30 | OP13-084 | engine/test/cards/OP13-084.test.ts | QA-OP13 Q30: OP13-082 Five Elders (12000) becomes 7000 |
| QA-OP14-EB04 Q5 | OP13-084 | engine/test/cards/OP13-084.test.ts | QA-OP14-EB04 Q5: a Marcus Mars so set counts as 7000 base power (an [On Play] limit of 7000 reaches it) |
| QA-OP10 Q5 | OP10-010 | engine/test/cards/OP10-010.test.ts | QA-OP10 Q5: 6000 power from given DON!! counts, and this Character counts itself (only one of 6000: +1000) |
| QA-PRB02 Q10 | PRB02-017 | engine/test/cards/PRB02-017.test.ts | QA-PRB02 Q10: an active opposing Character may be chosen; the active Leader may not |
| QA-OP07 Q20 (same cost) | EB04-048 | engine/test/cards/EB04-048.test.ts | QA-OP07 Q20 (same cost on OP07-085): Lucci himself may be the Character trashed |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-13 | OP13-079 | "play up to 1 {Mary Geoise} type Stage card from your deck" then (Q25) "shuffle their deck again" | the deck is shuffled after the search whether or not a Stage was played (as OP18-117) | shuffle only when a Stage was played | engine/test/cards/OP13-079.test.ts |
| OP-13 | OP13-079 | "you cannot include Events with a cost of 2 or more" | printed cost of the Event | none | engine/test/cards/OP13-079.test.ts |
| OP-13 | OP13-084 | "set the base power of all of your {Five Elders} type Characters to 7000" | includes Ju Peter himself (5000 to 7000), current type, read live on your turn only | the Five Elders other than itself | engine/test/cards/OP13-084.test.ts |
| PRB-02 | PRB02-017 | "Your opponent's rested Leader or up to 1 of your opponent's Characters other than [Monkey.D.Luffy] cannot attack" | one choice of up to 1 card among the rested Leader and the non-Luffy Characters (may choose none) | the rested Leader always affected, or a Character chosen instead | engine/test/cards/PRB02-017.test.ts |
| EB-04 | EB04-048 | "+1000 power and +2 cost for every 5 cards in your trash" / "trash 1 of your Characters" | per full 5 (floor); the cost may be Lucci himself | "1 of your Characters" means another one | engine/test/cards/EB04-048.test.ts |
| EB-05 | EB05-031 | "DON!! −1: If your Leader has the {The Vinsmoke Family} type, trash 10 cards" | the DON!! −1 is paid whatever the Leader | the cost is offered only with a {The Vinsmoke Family} Leader | engine/test/cards/EB05-031.test.ts |
| OP-11 | OP11-031 | "Up to 1 of your ... Characters can attack Characters on the turn in which it is played" | a timed [Rush: Character] on a Character on the field when it resolves; one played later is not covered | a Character played later the same turn may be chosen | engine/test/cards/OP11-031.test.ts |
| EB-03 | EB03-034 | "Draw 1 card and place 1 card from your hand at the top of your deck" | mandatory, exactly 1, the drawn card allowed | none | engine/test/cards/EB03-034.test.ts |

Ended: Mon Dec 21 14:42:43 EST 2026
