# OP-07 scripting, group 2 of 4: readings

Started: Fri Dec 18 18:55:42 EST 2026. Finished: Fri Dec 18 19:04:49 EST 2026.

Cards (26, all `verified: true` overrides kept as they were, none left unscripted): OP07-015, 036, 003, 004, 005, 006, 008, 009, 010, 011, 012, 013, 014, 016, 017, 020, 023, 024, 025, 030, 032, 033, 034, 037, 039, 041. No gap card (OP-07-G1 to G4) is in this group. One line per reading, with the card text.

- **OP07-015 Monkey.D.Dragon** "[Rush] [On Play] Give up to 2 rested DON!! cards to your Leader or 1 of your Characters." As OP12-013: "up to 2" asks a count (None, 1 or 2), then one card among the Leader and the Characters (Dragon himself included); the DON!! are rested cost-area DON!!, active ones are not used.
- **OP07-036 Demonic Aura ... Asura Demon Nine Flash** "[Main] Up to 1 of your Leader or Character cards gains +3000 power during this turn. Then, you may rest 1 of your Characters with a cost of 3 or more. If you do, rest up to 1 of your opponent's Characters with a cost of 5 or less." The +3000 is not conditional. The rested Character must be active (a rested one cannot be rested again) and may be the one just buffed; with no such Character the "you may" cannot be done and the second rest does not happen. [Trigger] "Rest up to 1 of your opponent's Characters with a cost of 4 or less." is a plain rest.
- **OP07-003 Outlook III** "[Activate: Main] You may trash this Character: Give up to 2 of your opponent's Characters −2000 power during this turn." A plain `trashSelf` cost (activating is the choice); "up to 2" picks 0, 1 or 2 different opposing Characters; usable with no opposing Character.
- **OP07-004 Curly.Dadan** "[On Play] You may trash 1 card from your hand: Look at 5 cards ...; reveal up to 1 Character card with 2000 power or less and add it to your hand. Then, place the rest at the bottom of your deck in any order." The cost needs a card in hand; the power limit reads the printed power of the cards in the deck; the search may take nothing.
- **OP07-005 Carina** "[Blocker] [On Play] Give up to 1 of your opponent's Characters −2000 power during this turn." Opposing Characters only.
- **OP07-006 Sterry** "[On Play] You may give your 1 active Leader −5000 power during this turn: Draw 1 card and trash 1 card from your hand." As EB03-006 (G62): the cost needs an active Leader; the trashed card may be the drawn one.
- **OP07-008 Mr. Tanaka** "[Blocker]" and [Trigger] "Play this card." As OP13-106's trigger.
- **OP07-009 Dogura & Magura** "[On Play] Up to 1 of your red Characters with a cost of 1 gains [Double Attack] during this turn." Current cost 1 and the colour red; Dogura & Magura (cost 2) is not a candidate.
- **OP07-010 Baccarat** "[Blocker] [On Your Opponent's Attack] [Once Per Turn] You may trash 1 card from your hand: Up to 1 of your Leader or Character cards gains +2000 power during this battle." As OP09-023: Baccarat may boost herself; the boost ends with the battle.
- **OP07-011 Bluejam** "[DON!! x1] [When Attacking] K.O. up to 1 of your opponent's Characters with 2000 power or less." `donGiven: 1` means 1 or more; current power.
- **OP07-012 Porchemy** "[On Play] Give up to 1 of your opponent's Characters −1000 power during this turn."
- **OP07-013 Masked Deuce** "[On Play] If your Leader is [Portgas.D.Ace], look at 5 ...; reveal up to 1 [Portgas.D.Ace] or red Event and add it to your hand." No colon, so an effect `if` (nothing is looked at with another Leader). "[Portgas.D.Ace]" is any card with that name (Character or Event); "red Event" is an Event whose colours include red. Taken to the hand revealed.
- **OP07-014 Moda** "[Your Turn] [On Play] Up to 1 of your [Portgas.D.Ace] cards gains +2000 power during this turn." QA-OP07 Q6: one ability. The Leader [Portgas.D.Ace] counts as one of "your cards"; so does a Character with that name.
- **OP07-016 Galaxy Wink** "[Main] Up to 1 of your [Revolutionary Army] type Characters gains +2000 power ... Then, give up to 1 of your opponent's Characters −1000 power". The two halves are independent "up to 1" picks (the −1000 happens with no Revolutionary Army Character); [Trigger] "Activate this card's [Main] effect." (OP18-058).
- **OP07-017 Dragon Breath** "[Main] K.O. up to 1 of your opponent's Characters with 3000 power or less and up to 1 of your opponent's Stages with a cost of 1 or less." QA-OP07 Q7: either alone; the Stage pick is not asked when the opponent has no Stage with a cost of 1 or less.
- **OP07-020 Aladine** "[Blocker] [On K.O.] If your Leader has the [Fish-Man] type, play up to 1 [Fish-Man] or [Merfolk] type Character card with a cost of 3 or less from your hand." Effect `if` on the Leader's {Fish-Man} type only (a {Merfolk}-only Leader does not count); any K.O. cause.
- **OP07-023 Caribou** "If you have 6 or more rested DON!! cards, this Character gains +1000 power. [Blocker]" As OP12-021: rested DON!! in the cost area; given DON!! are neither active nor rested; either turn.
- **OP07-024 Koala** "[On Your Opponent's Attack] You may rest this Character: Up to 1 of your [Fish-Man] type Characters with a cost of 5 or less gains [Blocker] during this turn." QA-OP07 Q9: the Character may block this attack; the [Blocker] lasts the turn. A rested Koala cannot pay.
- **OP07-025 Coribou** "[On Play] Play up to 1 [Caribou] with a cost of 4 or less from your hand rested." By name and cost (public facts: the pick is asked at max 0 with none in hand).
- **OP07-030 Pappag** "If you have a [Camie] Character, this Character gains [Blocker]." Your own [Camie] Character only (not the opponent's, not in hand).
- **OP07-032 Fisher Tiger** "This Character can attack Characters on the turn in which it is played. [On Play] If your Leader has the [Fish-Man] or [Merfolk] type, rest up to 1 of your opponent's Characters with a cost of 6 or less." `Rush: Character` as a permanent grant (OP14-090); the Leader condition is an effect `if`.
- **OP07-033 Monkey.D.Luffy** "If you have 3 or more Characters, your Characters with a cost of 3 or less other than [Monkey.D.Luffy] cannot be K.O.'d by your opponent's effects." As OP12-024 and OP11-005: Luffy counts himself towards the 3; battle K.O.s and your own effects are not stopped; Characters that arrive later are covered.
- **OP07-034 Roronoa Zoro** "[When Attacking] If you have 3 or more Characters, this Character gains +2000 power during this turn." Effect `if`; Zoro counts himself.
- **OP07-037 More Pizza!!** "[Main] Look at 5 ...; reveal up to 1 [Supernovas] type card other than [More Pizza!!] and add it to your hand ..." [Trigger] "Draw 1 card."
- **OP07-039 Edward Weevil** "[DON!! x1] [When Attacking] Look at 3 cards from the top of your deck and place them at the top or bottom of the deck in any order." As EB02-023 and OP11-049: one end for all three, then the order.
- **OP07-041 Gloriosa (Grandma Nyon)** "[On Play] Look at 5 ...; reveal up to 1 [Amazon Lily] or [Kuja Pirates] type card other than [Gloriosa (Grandma Nyon)] ..." The data name is "Gloriosa" (names never carry a parenthetical), so the self-exclusion filters on [Gloriosa] (the override's note).

Test notes: `engine/test/cards/helpers-op07g2.ts` holds this group's vanilla constants (unscripted or vanilla cards only, so a later script of another OP-07 card cannot change a test). No new engine primitive was needed and no card needs a `DECK_RULES` entry (none says "any number of this card").

No engine bugs found.

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-07 | OP07-014 Moda | "Up to 1 of your [Portgas.D.Ace] cards gains +2000 power" | The Leader [Portgas.D.Ace] and Characters named [Portgas.D.Ace] are both candidates | Characters only | engine/test/cards/OP07-014.test.ts |
| OP-07 | OP07-023 Caribou | "If you have 6 or more rested DON!! cards" | Rested DON!! in the cost area only; given DON!! are not counted | Given DON!! count as rested | engine/test/cards/OP07-023.test.ts |
| OP-07 | OP07-036 Asura Demon Nine Flash | "you may rest 1 of your Characters with a cost of 3 or more. If you do, rest up to 1 of your opponent's Characters ..." | The rested Character must be active; it may be the one just given +3000; with none the second rest does not happen | A rested Character may be "rested" again to satisfy "if you do" | engine/test/cards/OP07-036.test.ts |
| OP-07 | OP07-013 Masked Deuce | "[Portgas.D.Ace] or red Event" | A card named [Portgas.D.Ace] (any category) or an Event whose colours include red | Only red-only Events; or only Characters named Ace | engine/test/cards/OP07-013.test.ts |
| OP-07 | OP07-020 Aladine | "If your Leader has the [Fish-Man] type" | The exact type {Fish-Man} (a {Merfolk}-only Leader does not count) | {Merfolk} also counts | engine/test/cards/OP07-020.test.ts |
