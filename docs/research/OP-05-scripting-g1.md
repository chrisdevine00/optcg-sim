# OP-05 scripting, group 1 of 4: readings

Start: Fri Dec 18 21:30 EST 2026. End: Fri Dec 18 21:42:51 EST 2026.

Cards (25): OP05-002 to OP05-011, OP05-013 to OP05-027 (OP05-012 belongs to another group). 23 scripted, 2 need no script. All overrides were already `verified: true` (Limitless cross-check, 2026-11-24) and are kept unchanged. No engine gap was needed. One line per reading, with the card text.

## No script needed (printed keyword only)

- **OP05-013 Bunny Joe** "[Blocker] (After your opponent declares an attack, you may rest this card to make it the new target of the attack.)" Printed keyword only (override `keywords: ["Blocker"]`); the engine reads it from the data.
- **OP05-024 Kuween** Same text, same keyword (override `keywords: ["Blocker"]`).

## Readings

- **OP05-002 Belo Betty (Leader)** "[Activate: Main] [Once Per Turn] You may trash 1 [Revolutionary Army] type card from your hand: Up to 3 of your [Revolutionary Army] type Characters or Characters with a [Trigger] gain +3000 power during this turn." Cost: exactly 1 {Revolutionary Army} card from hand (not offered without one). "Characters with a [Trigger]" is a printed [Trigger] read through negation (Q48); a Character with both counts once; the Leader is never a target (Q3); 0 to 3 are chosen.
- **OP05-003 Inazuma** "If you have a Character with 7000 power or more other than this Character, this Character gains [Rush]." A permanent with an `exists` condition (`isSelf: false`, current power); read continuously (Q4 to Q6): [Rush] is lost when the condition stops holding, an attack already declared proceeds.
- **OP05-004 Emporio.Ivankov** "[Activate: Main] [Once Per Turn] If this Character has 7000 power or more, play up to 1 [Revolutionary Army] type Character card with 5000 power or less other than [Emporio.Ivankov] from your hand." No colon, so the If is an effect condition (B3A-R1): the use is spent under 7000 power. The play is "up to 1", asked at max 0.
- **OP05-005 Karasu** "[On Play] If your Leader has the [Revolutionary Army] type, give up to 1 of your opponent's Leader or Character cards -1000 power during this turn. [When Attacking] If this Character has 7000 power or more, ..." The [When Attacking] needs no Leader type (Q7); 7000 is current power (given DON!! counts).
- **OP05-006 Koala** "[On Play] If your Leader has the [Revolutionary Army] type, give up to 1 of your opponent's Characters -3000 power during this turn." Characters only; the lowering may take a Character below 0.
- **OP05-007 Sabo** "[On Play] K.O. up to 2 of your opponent's Characters with a total power of 4000 or less." `totalPower` as OP09-018: current power, unfloored (Q8, Q9).
- **OP05-008 Chaka** "[DON!! x1][Activate:Main][Once Per Turn] Give up to 2 rested DON!! cards to your Leader or 1 of your Characters." `donGiven: 1` condition; a count (2, 1, None) then exactly one card among the Leader and the Characters (Q10: not one each).
- **OP05-009 Toh-Toh** "[On Play] Draw 1 card if your Leader has 0 power or less." Your Leader's current power, unfloored.
- **OP05-010 Nico Robin** "[On Play] K.O. up to 1 of your opponent's Characters with 1000 power or less." Current power.
- **OP05-011 Bartholomew Kuma** "[On Play] K.O. up to 1 of your opponent's Characters with 2000 power or less. [Trigger] If your Leader is multicolored, play this card." Multicolored is the Leader's `multicolor` filter; with a one-color Leader the [Trigger] does nothing (the card goes to the trash).
- **OP05-014 Pell** "[DON!! x1][When Attacking] Give up to 1 of your opponent's Characters -2000 power during this turn." Characters only.
- **OP05-015 Belo Betty** "[On Play] Look at 5 cards from the top of your deck; reveal up to 1 [Revolutionary Army] type card other than [Belo Betty] and add it to your hand. Then, place the rest at the bottom of your deck in any order." As OP09-002: the search may take nothing; a second [Belo Betty] is excluded by name.
- **OP05-016 Morley** "[When Attacking] If this Character has 7000 power or more, your opponent cannot activate [Blocker] during this battle. [Trigger] You may trash 1 card from your hand: If your Leader is multicolored, play this card." `cannotActivateBlockerAgainstIt` (battle) on self as OP08-111. The If after the colon is an effect condition: the trashed card is lost when the Leader is one color.
- **OP05-017 Lindbergh** "[When Attacking] If this Character has 7000 power or more, K.O. up to 1 of your opponent's Characters with 3000 power or less. [Trigger] You may trash 1 card ..." As Morley's [Trigger] (OP05-115, OP12-109 shape).
- **OP05-018 Emporio Energy Hormone** "[Counter] Up to 1 of your Leader or Character cards gains +3000 power during this battle. Then, play up to 1 [Revolutionary Army] type Character card with 5000 power or less from your hand. [Trigger] Play up to 1 ..." "Then" is not "If you do": the play happens when no power target was chosen.
- **OP05-019 Fire Fist** "[Main] Give up to 1 of your opponent's Characters -4000 power during this turn. Then, if you have 2 or less Life cards, K.O. up to 1 of your opponent's Characters with 0 power or less. [Trigger] Activate this card's [Main] effect." The Life check is made whether or not a Character was lowered; the K.O. may take a different Character (Q11). [Trigger] is `activate` of its own `main` (OP18-058).
- **OP05-020 Four Thousand-Brick Fist** "[Main] Up to 1 of your Leader or Character cards gains +2000 power during this turn. Then, K.O. up to 1 of your opponent's Characters with 2000 power or less. [Trigger] ... +1000 ..." "Then, K.O." is not "If you do".
- **OP05-021 Revolutionary Army HQ** "[Activate: Main] You may trash 1 card from your hand and rest this Stage: Look at 3 cards ...; reveal up to 1 [Revolutionary Army] type card and add it to your hand. Then, place the rest at the bottom of your deck in any order." Costs: a hand trash of exactly 1 and `restSelf`; not offered with an empty hand or a rested Stage.
- **OP05-022 Donquixote Rosinante (Leader)** "[Blocker] ... [End of Your Turn] If you have 6 or less cards in your hand, set this Leader as active." Keyword `Blocker` (a Leader may block; Q12: it deals damage when the battle is lost, engine rule). The hand is counted when the [End of Your Turn] resolves (audit R4).
- **OP05-023 Vergo** "[DON!! x1][When Attacking] K.O. up to 1 of your opponent's rested Characters with a cost of 3 or less." Current cost; rested state read when the effect resolves.
- **OP05-025 Gladius** "[Activate: Main] You may rest this Character: Rest up to 1 of your opponent's Characters with a cost of 3 or less." Cost `restSelf`; no Once Per Turn; Gladius stays rested when nothing is chosen.
- **OP05-026 Sarquiss** "[DON!! x1][When Attacking][Once Per Turn] You may rest 1 of your Characters with a cost of 3 or more: Set this Character as active." Cost: rest exactly 1 active Character with a cost of 3 or more (as OP14-038); the attacking Sarquiss is already rested so cannot pay it himself; with no payer no offer is made.
- **OP05-027 Trafalgar Law** "[Activate: Main] You may trash this Character: Rest up to 1 of your opponent's Characters with a cost of 3 or less." Cost `trashSelf`; Law is trashed even when nothing is chosen.

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| Q3 | OP05-002 | engine/test/cards/OP05-002.test.ts | a Character with a [Trigger] qualifies without the type; a plain non-{Revolutionary Army} one does not; the Leader never does (Q3) |
| Q48 | OP05-002 | engine/test/cards/OP05-002.test.ts | Q48: a Character whose [Trigger] is negated is no longer a Character with a [Trigger] |
| Q4 | OP05-003 | engine/test/cards/OP05-003.test.ts | Q4: when the 7000 Character is lost before attacking, [Rush] is lost and it cannot attack |
| Q5 | OP05-003 | engine/test/cards/OP05-003.test.ts | Q5: if the condition stops holding during the battle, the battle proceeds as is |
| Q6 | OP05-003 | engine/test/cards/OP05-003.test.ts | Q6: a 7000 Character gained later in the turn gives [Rush] (a buff counts: current power) |
| Q7 | OP05-005 | engine/test/cards/OP05-005.test.ts | Q7 [When Attacking]: with 7000 power, -1000 power even with a Leader that is not {Revolutionary Army} |
| Q8 | OP05-007 | engine/test/cards/OP05-007.test.ts | Q8: a single Character of exactly 4000 power may be K.O.d; 5000 is not offered |
| Q9 | OP05-007 | engine/test/cards/OP05-007.test.ts | Q9: a -2000 power Character and a 6000 power Character together (4000) may both be K.O.d |
| Q10 | OP05-008 | engine/test/cards/OP05-008.test.ts | Q10: both DON!! go to ONE card (here a Character), not one each to the Leader and a Character |
| Q11 | OP05-019 | engine/test/cards/OP05-019.test.ts | Q11: the K.O. may take a different Character than the one lowered |
| Q12 | OP05-022 | engine/test/cards/OP05-022.test.ts | Q12: a Leader that blocked and loses the battle takes damage |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-05 | OP05-002 | "Characters with a [Trigger]" | A printed [Trigger] read through negation (Q48); a Character with both the type and a [Trigger] counts once | none found | engine/test/cards/OP05-002.test.ts |
| OP-05 | OP05-004 | "[Once Per Turn] If this Character has 7000 power or more, play ..." | No colon: effect condition, so Once Per Turn is spent under 7000 power (DECISIONS 2026-11-24, B3A-R1) | The If gates the activation and the use is kept | engine/test/cards/OP05-004.test.ts |
| OP-05 | OP05-018 | "Then, play up to 1 [Revolutionary Army] type Character card" | Not "If you do": the play is offered even when no power target was chosen | Only after a power target was chosen | engine/test/cards/OP05-018.test.ts |
| OP-05 | OP05-019 | "Then, if you have 2 or less Life cards, K.O. ..." | Checked after the -4000 step whether or not a Character was lowered | Only when a Character was lowered | engine/test/cards/OP05-019.test.ts |
| OP-05 | OP05-020 | "Then, K.O. up to 1 of your opponent's Characters with 2000 power or less" | Not "If you do": the K.O. is offered even when no power target was chosen | Only after a power target was chosen | engine/test/cards/OP05-020.test.ts |
| OP-05 | OP05-022 | "[End of Your Turn] If you have 6 or less cards in your hand" | The hand is counted when the effect resolves, after other End-of-turn effects ordered before it | Counted at the start of the End Phase | engine/test/cards/OP05-022.test.ts |
| OP-05 | OP05-026 | "You may rest 1 of your Characters with a cost of 3 or more: Set this Character as active" | The cost rests exactly 1 other active Character; the attacking Sarquiss (rested) cannot pay it himself | The cost could be left unpaid or paid by a rested card | engine/test/cards/OP05-026.test.ts |
