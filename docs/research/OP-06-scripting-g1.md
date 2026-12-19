# OP-06 scripting, group 1 of N: readings

Start: Fri Dec 18 19:55:14 EST 2026. End: Fri Dec 18 20:10:06 EST 2026.

Cards: OP06-001, 002, 003, 004, 006, 007, 009, 010, 011, 012, 013, 014, 015, 016, 018, 019, 020, 021, 022, 023, 024, 025, 027, 028, 029, 030 (26 in the group; 25 scripted). Not scripted: OP06-026 Koushirou (needs OP-06-G3, the player restriction "cannot attack a Leader"; waits for the engine wave). Data: OP06-009 and OP06-021 verified against Limitless (2026-12-18) and set `verified: true`; OP06-007 got a cleanup patch ("[On play]" to "[On Play]", so its text unit is found) and `cards:update --allow-script-changes` was run for it (its script hash follows the patched text). OP06-024, -028, -029 were already verified with the "FIsh" patch. All [Trigger] lines and keywords of the group were checked against the audit's Limitless pass (OP06-013, -018, -019, -023 have their Trigger; OP06-009 lists Blocker, OP06-022 Double Attack).

- **OP06-001 Uta** "You may trash 1 {FILM} card from your hand: ... Then, add up to 1 DON!! card from your DON!! deck and rest it." Cost is a hand trash of exactly 1 with a {FILM} filter; the question is asked even with no {FILM} card in hand (the hand is hidden) and then only "no" is legal; the DON!! add is an "up to 1" count question, and happens even when no Character was chosen.
- **OP06-002 Inazuma** "If this Character has 7000 power or more, this Character gains [Banish]." A permanent read on current power (DON!!, buffs and lowerings count).
- **OP06-006 Saga** "... Then, trash 1 of your [FILM] type Characters at the end of this turn." A `delayed` end-of-turn step, mandatory when a {FILM} Character is there; Saga is himself a {FILM} Character and may be the one trashed (R5, below). The DON!! x1 is `donGiven: 1`; the +1000 lasts until the start of your next turn.
- **OP06-009 Shuraiya** "[When Attacking] / [On Block] [Once Per Turn] This Character's base power becomes the same as your opponent's Leader until the start of your next turn." `setBasePower` from the Leader's current power at resolution (DON!! included), so Shuraiya's own DON!! and Counters add on top (Q3 to Q5); one shared Once Per Turn.
- **OP06-011 Tot Musica** "You may rest 1 of your [Uta] cards: ..." The rest cost takes a Leader or Character named Uta that is active.
- **OP06-012 Bear.King** "... a Leader or Character with a base power of 6000 or more, this Character cannot be K.O.'d in battle." Base power; the opponent's Leader (5000 base in tests) never qualifies on its own; effects still K.O. it.
- **OP06-013 Monkey.D.Luffy** [Trigger] "Activate this card's [On Play] effect." `activate onPlay of self`; the card is not played (Q6).
- **OP06-014 Ratchet** "You may trash any number of [FILM] type cards from your hand. Your Leader or 1 of your Characters gains +1000 power during this battle for every card trashed." One target for the whole bonus (Q7); same shape as ST16-002.
- **OP06-015 Lily Carnation** cost "trash 1 of your Characters with 6000 power or more": current power; Lily (0 power) never pays for herself; "2000 to 5000" is power >= 2000 and <= 5000, played rested.
- **OP06-016 Raise Max** cost "place this Character at the bottom of the owner's deck": as OP09-008; paid even if no target is then chosen.
- **OP06-018 Gum-Gum King Kong Gatling** "Then, if your opponent has a Character with 7000 power or more": current power, checked after the first boost; the second boost may go to another card (Q8).
- **OP06-020 Hody Jones** "Rest up to 1 of your opponent's DON!! cards or Characters with a cost of 3 or less. Then, you cannot add Life cards ...": the cost limit is on Characters only (EB03-061); the restriction applies even when nothing was rested; no Once Per Turn, the cost rests the Leader.
- **OP06-021 Perona** "Choose one" with Once Per Turn; the second mode is -1 cost this turn on up to 1 opponent Character.
- **OP06-022 Yamato** "If your opponent has 3 or less Life cards, give up to 2 rested DON!! cards to 1 of your Characters": an effect `if` (no colon), so Once Per Turn is spent with 4 or more Life; a Character, not the Leader; the engine asks how many (2, 1, None).
- **OP06-023 Arlong** "Up to 1 of your opponent's rested Leader cannot attack until the end of your opponent's next turn": the target must be rested when chosen; it refreshes and cannot attack (Q9).
- **OP06-024 Ikaros Much** "If your Leader has the [New Fish-Man Pirates] type, play up to 1 ... Then, add 1 card from the top of your Life cards to your hand." The Life add is inside the Leader condition (R7); it happens when nothing was played (Q11). [Hyouzou] is excluded by name (Q10, R8).
- **OP06-025 Camie** "reveal up to 1 'Fish-Man' or 'Merfolk' type card other than [Camie]": exact types; a second [Camie] (also the vanilla OP03-101) is excluded by name.
- **OP06-027 Gyro** "[On K.O.] Rest up to 1 of your opponent's Characters with a cost of 3 or less."
- **OP06-028 Zeo** "[DON!! x1][When Attacking] If your Leader has the [New Fish-Man Pirates] type, set up to 1 of your DON!! cards as active and this Character gains +1000 power ... Then, add 1 card from the top of your Life cards": all three inside the Leader condition; the DON!! count is asked (1 or None); the Life add happens when no DON!! was set (Q14).
- **OP06-029 Daruma** "[Once Per Turn] ... set this Character as active and ... +1000 ... add 1 Life": same shape, `setActive` self.
- **OP06-030 Dosun** "cannot be K.O.'d in battle and gains +2000 power until the start of your next turn": `cannotBeKOd` cause battle with the `untilStartOfYourNextTurn` duration; no [DON!!] condition.
- **Simple cards** (no reading beyond the text): OP06-003, -004, -007, -010, -016, -019.

Test notes: {New Fish-Man Pirates} Leader is OP06-020 (its only ability is an unused [Activate: Main]), {FILM} Leader OP06-001, FILM vanillas P-015 (1/3000), ST05-012 (3/5000), OP07-007 (4/6000); {Fish-Man} vanillas ST03-006 (2), OP07-027 (4), OP14-055 (5); {Revolutionary Army} vanillas OP05-012 (5000), EB05-041 (4000), OP13-088 (6000). A lone candidate of a cost is taken without a question (OP06-015, -022 tests). Given DON!! needs a smaller cost area (the scenario holds at most 10 DON!! in all, and the DON!! deck must have cards for Uta's add).

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| Q1 | OP06-002 | engine/test/cards/OP06-002.test.ts | a timed boost to 7000 gives it, and it is lost when the power drops back (QA-OP06 Q1) |
| Q2 | OP06-006 | engine/test/cards/OP06-006.test.ts | still trashes a {FILM} Character at the end of the turn when Saga has left the field (QA-OP06 Q2) |
| Q3 | OP06-009 | engine/test/cards/OP06-009.test.ts | its own DON!! add on top of the new base power (QA-OP06 Q3) |
| Q4 | OP06-009 | engine/test/cards/OP06-009.test.ts | [On Block]: takes the attacking Leader's power (DON!! included) and a Counter may still raise it (QA-OP06 Q4) |
| Q5 | OP06-009 | engine/test/cards/OP06-009.test.ts | reads the Leader's power when the effect resolves: a later Counter does not change it (QA-OP06 Q5) |
| Q6 | OP06-013 | engine/test/cards/OP06-013.test.ts | [Trigger]: activates the [On Play] effect, and the card is not played (QA-OP06 Q6) |
| Q7 | OP06-014 | engine/test/cards/OP06-014.test.ts | the whole bonus goes to ONE card, never split between Characters (QA-OP06 Q7) |
| Q8 | OP06-018 | engine/test/cards/OP06-018.test.ts | [Main]: +3000 power ... a different card may be chosen, QA-OP06 Q8 |
| Q9 | OP06-023 | engine/test/cards/OP06-023.test.ts | [On Play] trash 1 card: up to 1 of your opponent's rested Leader cannot attack ... |
| Q10 | OP06-024 | engine/test/cards/OP06-024.test.ts | [Hyouzou] cannot be played by this effect (QA-OP06 Q10) |
| Q11 | OP06-024 | engine/test/cards/OP06-024.test.ts | the Life card is added even when nothing was played (QA-OP06 Q11) |
| Q12, Q13 | OP06-026 | none | not scripted (OP-06-G3) |
| Q14 | OP06-028 | engine/test/cards/OP06-028.test.ts | the Life card is added even when no DON!! was set active (QA-OP06 Q14) |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-06 | OP06-020 | "Rest up to 1 of your opponent's DON!! cards or Characters with a cost of 3 or less. Then, you cannot add Life cards ..." | The cost limit applies to Characters only; the restriction applies even when nothing was rested | The restriction only when something was rested | engine/test/cards/OP06-020.test.ts |
| OP-06 | OP06-022 | "give up to 2 rested DON!! cards to 1 of your Characters" | A Character, never the Leader; 0, 1 or 2 DON!! to the same card | The Leader is a valid receiver | engine/test/cards/OP06-022.test.ts |
| OP-06 | OP06-006 | "trash 1 of your [FILM] type Characters at the end of this turn" | Saga himself may be the one trashed; mandatory when a {FILM} Character is there | Another Character only | engine/test/cards/OP06-006.test.ts |
| OP-06 | OP06-009 | "base power becomes the same as your opponent's Leader" | The Leader's current power at resolution is the new base, DON!! and Counters of Shuraiya add on top (Q3 to Q5) | The Leader's base power (Limitless prints "becomes the same power as") | engine/test/cards/OP06-009.test.ts |
| OP-06 | OP06-024, -028, -029, -030 | "If your Leader has the [New Fish-Man Pirates] type, ... Then, add 1 card from the top of your Life cards to your hand." | The Life add is inside the Leader condition (OP-08 R1 pattern) | The add happens with any Leader | engine/test/cards/OP06-024.test.ts, OP06-028, OP06-029, OP06-030 |
| OP-06 | OP06-024 | Q10: Hyouzou cannot be played by this [On Play] (the Q&A cites Hyouzou's updated text; the current official text has no restriction) | Follow the Q&A: cards named Hyouzou are excluded by name | Hyouzou is playable (current card text) | engine/test/cards/OP06-024.test.ts |
| OP-06 | OP06-011 | "rest 1 of your [Uta] cards" | A Leader or Character named Uta, active | Characters only | engine/test/cards/OP06-011.test.ts |

No engine bugs found. Engine requirements for the group: none (OP06-026 waits for G3).
