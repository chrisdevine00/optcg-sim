# OP-04 scripting, group 1 of N: readings

Started 2026-12-19 10:53 EST, finished 2026-12-19 11:04 EST (branch `cards/OP-04` head 4e9a2a6f, then this worktree).

Cards: OP04-001, 002, 003, 004, 005, 006, 008, 009, 010, 011, 012, 013, 014, 015, 017, 018, 019, 020, 039, 040, 058, 118 (22 cards, all now `verified: true`, none left unscripted). OP04-014 has an override with `keywords: ["Banish"]` and no script (as the brief says). Every override cites the official card list (series 569104), read by hand on 2026-12-18/19; the data text matched the official text for all 22 cards (OP04-118 only lacks its [Rush] reminder's closing parenthesis, cosmetic). OP04-005 and OP04-118 print no keyword of their own (the [Blocker] and [Rush] are conditional or granted), so their `keywords` are empty. No data fix and no new gap was needed. Engine bugs found: none. No card here needs a `DECK_RULES` entry.

One line per reading, with the card text.

- **OP04-001 Nefeltari Vivi (Leader)** "This Leader cannot attack. [Activate: Main] [Once Per Turn] (2): Draw 1 card and up to 1 of your Characters gains [Rush] during this turn." The first sentence is a permanent of the Leader (as OP07-097); the activation has a mandatory DON!! cost of 2, then draws and grants [Rush] (a Character, not the Leader) in one sequence; "up to 1" may be left empty, the draw still happens.
- **OP04-019 Donquixote Doflamingo (Leader)** "[End of Your Turn] Set up to 2 of your DON!! cards as active." As ST24-003 with 2: a count prompt, cost-area DON!! only (QA-OP04 Q12: a DON!! given to a Character is not set).
- **OP04-020 Issho (Leader)** "[DON!! x1] [Your Turn] Give all of your opponent's Characters −1 cost. [End of Your Turn] (1): Set up to 1 of your Characters with a cost of 5 or less as active." [DON!! x1] and [Your Turn] cover only the first sentence (permanent, as OP08-083); the End of Your Turn ability needs no DON!! given. The (1) is an optional cost; a DON!! set active by another end-of-turn effect may pay it (Q13, the player orders the two effects); any Character of cost 5 or less (current cost), active ones included.
- **OP04-039 Rebecca (Leader)** "This Leader cannot attack. [Activate: Main] [Once Per Turn] (1): If you have 6 or less cards in your hand, look at 2 cards from the top of your deck; reveal up to 1 {Dressrosa} type card and add it to your hand. Then, trash the rest." Permanent no-attack; the "If" is after the cost colon, so an effect condition: with 7 or more cards the ability is used, the DON!! rested and nothing happens. The hand size is public, so the condition is allowed (hidden-gate test); the take is "up to 1", the rest is trashed.
- **OP04-040 Queen (Leader)** "[DON!! x1] [When Attacking] If you have a total of 4 or less cards in your Life area and hand, draw 1 card. If you have a Character with a cost of 8 or more, you may add up to 1 card from the top of your deck to the top of your Life cards instead of drawing 1 card." One condition on Life + hand (a `sum`); with a cost 8 Character the player chooses between the draw and the Life card (Q30); choosing the Life card then declining the move adds and draws nothing. The "may" is the engine's yes/no after the choice.
- **OP04-058 Crocodile (Leader)** "[Opponent's Turn] [Once Per Turn] When a DON!! card on your field is returned to your DON!! deck by your effect, add up to 1 DON!! card from your DON!! deck and set it as active." `donReturned` with `cause: 'yourEffect'`, opponent's turn only, once per turn; your own DON!! −N costs count (RL-16), the opponent's effect returning your DON!! does not; the order against a [Trigger]-played Character's [On Play] is the controller's (Q39).
- **OP04-002 Igaram** "[Activate: Main] You may rest this Character and give your 1 active Leader −5000 power during this turn: Look at 5 cards from the top of your deck; reveal up to 1 {Alabasta} type card and add it to your hand. Then, place the rest at the bottom of your deck in any order." Costs: rest Igaram and −5000 on your active Leader (state active, exactly 1; payable at 0 power, Q1); the exact type {Alabasta}; "up to 1" may be empty.
- **OP04-003 Usopp** "[On K.O.] K.O. up to 1 of your opponent's Characters with 5000 base power or less." Base power is the printed power (Q2); Characters only; fires for a K.O. of any cause.
- **OP04-004 Karoo** "[Activate: Main] You may rest this Character: Give up to 1 rested DON!! card to each of your {Alabasta} type Characters." `giveDon` rested, `each` and `upTo` (as OP18-046); Characters only (an {Alabasta} Leader gets none), Karoo himself included; with fewer rested DON!! than targets the player picks (Q3); a DON!! already given is never used (Q4).
- **OP04-005 Kung Fu Jugon** "If you have a [Kung Fu Jugon] other than this Character, this Character gains [Blocker]." A permanent with an `exists` on another Character of that name (own side); two Jugons give each other [Blocker].
- **OP04-006 Koza** "[When Attacking] You may give your 1 active Leader −5000 power during this turn: This Character gains +2000 power until the start of your next turn." Optional cost on the active Leader (payable at 0 power, Q5); +2000 lasts through the opponent's turn.
- **OP04-008 Chaka** "[DON!! x1] [When Attacking] If your Leader is [Nefeltari Vivi], give up to 1 of your opponent's Characters −3000 power during this turn. Then, K.O. up to 1 of your opponent's Characters with 0 power or less." Leader name condition covers both sentences; the K.O. is a separate pick on current power, any Character (Q6), including the one just lowered.
- **OP04-009 Super Spot-Billed Duck Troops** "[When Attacking] You may give your 1 active Leader −5000 power during this turn: Return this Character to the owner's hand at the end of this turn." Optional Leader cost (Q7); a delayed return of this Character at the end of the turn (as ST12-012 written over `characters` with `isSelf`); nothing returns if it left the field.
- **OP04-010 Tony Tony.Chopper** "[On Play] Play up to 1 {Animal} type Character card with 3000 power or less from your hand." Exact type {Animal} (not {Animal Kingdom Pirates}); printed power in hand, inclusive; the pick is on public facts and asked at max 0 with no candidate.
- **OP04-011 Nami** "[When Attacking] Reveal 1 card from the top of your deck. If the revealed card is a Character card with 6000 power or more, this Character gains +3000 power during this turn. Then, place the revealed card at the bottom of your deck." Mandatory reveal (Q8); printed power; the card goes to the bottom whatever it is (as EB01-029).
- **OP04-012 Nefeltari Cobra** "[Your Turn] All of your {Alabasta} type Characters other than this Character gain +1000 power." Permanent on your turn, own Characters of the exact type, not Cobra himself, not the Leader.
- **OP04-013 Pell** "[DON!! x1] [When Attacking] K.O. up to 1 of your opponent's Characters with 4000 power or less." Current power, inclusive; Characters only.
- **OP04-014 Monkey.D.Luffy** "[Banish]": override with `keywords: ["Banish"]`, no script.
- **OP04-015 Roronoa Zoro** "[On Play] Give up to 1 of your opponent's Characters −2000 power during this turn." Characters only; "up to 1" may be empty.
- **OP04-017 Happiness Punch** "[Counter] Give up to 1 of your opponent's Leader or Character cards −2000 power during this turn. Then, if your Leader is active, give up to 1 of your opponent's Leader or Character cards −1000 power during this turn." Two sequential picks; the second only with an active Leader (checked when it resolves); the same card may take both (Q10).
- **OP04-018 Enchanting Vertigo Dance** "[Main] If your Leader has the {Alabasta} type, give up to 2 of your opponent's Characters −2000 power during this turn. [Trigger] Activate this card's [Main] effect." One pick of up to 2 different Characters (Q11); Leader type is the exact {Alabasta}; the [Trigger] activates the [Main].
- **OP04-118 Nefeltari Vivi** "All of your red Characters with a cost of 3 or more other than this Character gain [Rush]." Permanent grant on own red Characters with current cost 3 or more, re-derived continuously (Q59: a cost lowered under 3 removes the [Rush]); the Leader is not a Character.

Test notes: {Alabasta} vanilla is OP04-007 Sanji (red, cost 1, 3000), the cost 8 Character is OP04-014; the {Alabasta} Leader used is OP04-001 itself (its [Activate: Main] is inert unless activated), and ST01-001 is the usual non-{Alabasta} Leader. The planted abilities in the Crocodile and Issho tests use `withAbilities`.

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| 1 | OP04-002 | engine/test/cards/OP04-002.test.ts | QA-OP04 Q1: payable when the active Leader is already at 0 power (it goes to -5000) |
| 2 | OP04-003 | engine/test/cards/OP04-003.test.ts | QA-OP04 Q2: base power is the printed power, so a buff or a lowering does not move a Character in or out |
| 3 | OP04-004 | engine/test/cards/OP04-004.test.ts | QA-OP04 Q3: with fewer rested DON!! than targets, the player picks which Characters get one |
| 4 | OP04-004 | engine/test/cards/OP04-004.test.ts | QA-OP04 Q4: only rested DON!! in the cost area, never one already given to a Character |
| 5 | OP04-006 | engine/test/cards/OP04-006.test.ts | QA-OP04 Q5: payable when the active Leader is already at 0 power |
| 6 | OP04-008 | engine/test/cards/OP04-008.test.ts | QA-OP04 Q6: the K.O. may take a different Character than the one lowered |
| 7 | OP04-009 | engine/test/cards/OP04-009.test.ts | QA-OP04 Q7: payable when the active Leader is already at 0 power |
| 8 | OP04-011 | engine/test/cards/OP04-011.test.ts | QA-OP04 Q8: the reveal is mandatory (no prompt to decline it) |
| 10 | OP04-017 | engine/test/cards/OP04-017.test.ts | QA-OP04 Q10: the same card may take both (-3000 in all) |
| 11 | OP04-018 | engine/test/cards/OP04-018.test.ts | QA-OP04 Q11: two different Characters, never -4000 on one (a chosen Character is not offered again) |
| 12 | OP04-019 | engine/test/cards/OP04-019.test.ts | QA-OP04 Q12: a DON!! given to a Character is not set active (cost area only) |
| 13 | OP04-020 | engine/test/cards/OP04-020.test.ts | QA-OP04 Q13: a DON!! made active by another [End of Your Turn] effect can pay the (1) |
| 30 | OP04-040 | engine/test/cards/OP04-040.test.ts | QA-OP04 Q30: with a cost 8 Character the draw can be chosen instead of adding to Life |
| 39 | OP04-058 | engine/test/cards/OP04-058.test.ts | QA-OP04 Q39: with a [Trigger] "DON!! -1: Play this card" the controller orders the Crocodile effect and the [On Play] |
| 59 | OP04-118 | engine/test/cards/OP04-118.test.ts | QA-OP04 Q59: the cost is the current cost: a Character whose cost falls below 3 loses [Rush] |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-04 | OP04-001, OP04-039 | "This Leader cannot attack." | A permanent of the Leader (as OP07-097): a negated Leader may attack | A rule negation does not touch it | engine/test/cards/OP04-001.test.ts |
| OP-04 | OP04-020 | "[DON!! x1] [Your Turn] Give all ... −1 cost. [End of Your Turn] (1): ..." | [DON!! x1] and [Your Turn] cover the first sentence only; the End of Your Turn ability needs no DON!! given | [DON!! x1] covers both | engine/test/cards/OP04-020.test.ts |
| OP-04 | OP04-039 | "(1): If you have 6 or less cards in your hand, look at 2 ..." | The If is after the cost colon: an effect condition (B3A-R1); with 7+ cards the ability is used and nothing happens | The condition gates the activation | engine/test/cards/OP04-039.test.ts |
| OP-04 | OP04-040 | "you may add up to 1 card from the top of your deck to the top of your Life cards instead of drawing 1 card" | Both parts are read at resolution; with a cost 8 Character the player chooses the draw or the Life card (Q30); choosing the Life card and declining adds and draws nothing | The draw happens when no card is added | engine/test/cards/OP04-040.test.ts |
| OP-04 | OP04-058 | "returned to your DON!! deck by your effect" | Your own DON!! −N costs count (a cost is part of the effect, RL-16), on the opponent's turn; the opponent's effect returning your DON!! does not | Only an effect's own text, not its cost | engine/test/cards/OP04-058.test.ts |
| OP-04 | OP04-004 | "Give up to 1 rested DON!! card to each of your {Alabasta} type Characters" | Characters only (an {Alabasta} Leader gets none); Karoo included; up to 1 each | The Leader counts | engine/test/cards/OP04-004.test.ts |
| OP-04 | OP04-008 | "If your Leader is [Nefeltari Vivi], give ... −3000 ... Then, K.O. ... 0 power or less." | The K.O. is inside the Leader condition | The K.O. with any Leader | engine/test/cards/OP04-008.test.ts |
| OP-04 | OP04-009 | "Return this Character to the owner's hand at the end of this turn." | A delayed effect; returns the same Character only if still on the field | None | engine/test/cards/OP04-009.test.ts |
| OP-04 | OP04-011 | "a Character card with 6000 power or more" | The printed power of the revealed card; the card goes to the bottom whatever it is | None | engine/test/cards/OP04-011.test.ts |
