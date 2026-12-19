# OP-03 scripting, group 2 of the every-card batch: readings

Started Sat Dec 19 12:33:01 EST 2026; finished Sat Dec 19 13:05 EST 2026 (`date` at the last commit).

Cards: OP03-017, 018, 019, 020, 024, 025, 026, 027, 028, 029, 030, 031, 032, 033, 034, 036, 037, 038, 039 (19 cards, all `verified: true`). OP03-031 Pearl is [Blocker] only: a verified override with `keywords: ["Blocker"]`, no script. The other 18 are scripted from existing shapes; no engine primitive was missing and no card is left unscripted. Every override cites the official OP-03 card list (`https://en.onepiece-cardgame.com/cardlist/?series=569103`, the cached page read by hand, cross-check). The data text of all 19 matches the official list apart from the cosmetic differences the audit already lists (the `<Slash>` icon of OP03-032, "[Main] / [Counter]" of OP03-017, type order). The three audit data fixes in this group (OP03-036 and -038 `types`, OP03-039 [Trigger]) match the official list and are now verified. No card needed a `keywords` entry except Pearl ([Krieg]'s [Double Attack] is granted by a [DON!! x1] permanent, not a printed keyword line).

One line per reading, with the card text.

- **OP03-017 Cross Fire** "[Main]/[Counter] If your Leader's type includes "Whitebeard Pirates", give up to 1 of your opponent's Characters −4000 power during this turn." Two timings (`main`, `counter`) of one ability; the If is an effect `if` (no cost): with another Leader the Event is played and nothing happens. "Type includes" is a substring of a type ({The Four Emperors}/{Whitebeard Pirates} both qualify). [Trigger] activates the [Main].
- **OP03-018 Fire Fist** "[Main] You may trash 1 Event from your hand: K.O. up to 1 of your opponent's Characters with 5000 power or less and up to 1 of your opponent's Characters with 4000 power or less." Optional cost: trash exactly 1 Event from the hand (Fire Fist itself is not in the hand); the two K.O.s are two different Characters picked one after the other (R11, 5000 one first, the second excludes it). Either "up to 1" may be left empty.
- **OP03-019 Fiery Doll** "[Main] Your Leader gains +4000 power during this turn." [Trigger] −10000 on up to 1 opponent Leader or Character (power is not floored: a 6000 Character goes to −4000).
- **OP03-020 Striker** "[Activate: Main] ② You may rest this Stage: If your Leader is [Portgas.D.Ace], look at 5 ...; reveal up to 1 Event and add it to your hand. Then, place the rest at the bottom of your deck in any order." Costs: rest 2 DON!! and this Stage. The If follows the cost colon, so it is an effect condition (DECISIONS 2026-11-24, B3A-R1): with another Leader the cost is paid and nothing happens. The search may take nothing; the pick is on a public fact (Event).
- **OP03-024 Gin** "[On Play] If your Leader has the {East Blue} type, rest up to 2 of your opponent's Characters with a cost of 4 or less." Opponent Characters only; an already rested one may be picked.
- **OP03-025 Krieg** "[On Play] You may trash 1 card from your hand: K.O. up to 2 of your opponent's rested Characters with a cost of 4 or less. [DON!! x1] This Character gains [Double Attack]." Optional cost (exactly 1 card, any card); rested opponent Characters only; the [Double Attack] is a permanent under `donGiven: 1` (1 or more DON!! given).
- **OP03-026 Kuroobi** "[On Play] If your Leader has the {East Blue} type, rest up to 1 of your opponent's Characters." [Trigger] "Play this card." The [On Play] then runs for an {East Blue} Leader.
- **OP03-027 Sham** "[On Play] If your Leader has the {East Blue} type, rest up to 1 of your opponent's Characters with a cost of 2 or less and, if you don't have [Buchi], play up to 1 [Buchi] from your hand." QA-OP03 Q11: both halves are inside the Leader condition. "If you don't have [Buchi]" is read after the rest, on your field (R12), and does not depend on whether a Character was rested ("and", not "then"); the play is asked on the name only ("up to 1", asked at max 0 with no [Buchi] in hand).
- **OP03-028 Jango** "[On Play] Choose one: • Set up to 1 of your {East Blue} type Leader or Character cards with a cost of 6 or less as active. • Rest this Character and up to 1 of your opponent's Characters." QA-OP03 Q12: the first mode needs the {East Blue} type. QA-OP03 Q13: Jango must be rested in the second mode (the opponent pick is the "up to"). An {East Blue} Leader is eligible for the first mode (a Leader has no cost, M6b-Q48, R13); Jango himself (cost 5) is a candidate; either mode may be chosen even when it does nothing.
- **OP03-029 Chew** "[On Play] K.O. up to 1 of your opponent's rested Characters with a cost of 4 or less." [Trigger] "Play this card."
- **OP03-030 Nami** "[On Play] Look at 5 cards ...; reveal up to 1 green {East Blue} type card other than [Nami] and add it to your hand. Then, place the rest at the bottom of your deck in any order." Any card category that is green and has the exact type {East Blue}, other than the name [Nami]; the search may take nothing; only the top 5 are looked at. [Trigger] "Play this card."
- **OP03-031 Pearl** "[Blocker]". Override only (`keywords: ["Blocker"]`); two tests of the keyword.
- **OP03-032 Buggy** "This Character cannot be K.O.'d in battle by <Slash> attribute cards." As OP03-008: `cannotBeKOd` battle `by` attribute Slash, read on the attacker (Leader or Character); effects and other attributes still K.O. it. The data writes the icon as "Slash" in quotes (audit section 5, cosmetic).
- **OP03-033 Hatchan** "[Trigger] If your Leader has the {East Blue} type, play this card." Trigger only. QA-OP03 Q14: with another Leader the [Trigger] may still be activated and the card is trashed without being played (the engine's destination for an activated [Trigger], DECISIONS 2026-11-24).
- **OP03-034 Buchi** "[On Play] K.O. up to 1 of your opponent's rested Characters with a cost of 2 or less."
- **OP03-036 Out-of-the-Bag** "[Main] You may rest 1 of your {East Blue} type Characters: Set up to 1 of your [Kuro] cards as active." Optional cost (rest exactly 1 active {East Blue} Character, which may itself be the [Kuro]); QA-OP03 Q15: "your [Kuro] cards" is both your Leader [Kuro] and your Character [Kuro] cards. [Trigger] K.O. up to 1 rested opponent Character with a cost of 3 or less.
- **OP03-037 Tooth Attack** "[Main] You may rest 1 of your {East Blue} type Characters: K.O. up to 1 of your opponent's rested Characters with a cost of 3 or less." [Trigger] "Play up to 1 Character card with a cost of 4 or less and a [Trigger] from your hand." The pick is asked on public facts (Character, cost, has a [Trigger]) with "up to 1", so no prompt depends on the hand.
- **OP03-038 Deathly Poison Gas Bomb MH5** "[Main] Rest up to 2 of your opponent's Characters with a cost of 2 or less." [Trigger] rest up to 1 with a cost of 5 or less.
- **OP03-039 One, Two, Jango** "[Main] Rest up to 1 of your opponent's Characters with a cost of 1 or less. Then, up to 1 of your Characters gains +1000 power during this turn." The two steps are independent ("Then" orders them); Characters only for the buff. [Trigger] rest up to 1 with a cost of 4 or less.

Test notes: `engine/test/cards/helpers-op03g2.ts` holds the group's constants: the {Whitebeard Pirates} Leader [Portgas.D.Ace] OP16-001 (an [Activate: Main] only), the {East Blue} Leader [Kuro] OP03-021 (an [Activate: Main] only), [Kawamatsu] OP01-037 (a [Trigger] Character with no [On Play]) and [Jinbe] OP07-102 (cost 5 with a [Trigger]). OP03-027's test strips Buchi's own [On Play] with `withAbilities`.

Stand-in tests changed (cards now scripted that were unscripted stand-ins): `engine/test/rules/zones-and-play.test.ts` (an unscripted red Event: OP03-017 replaced by OP01-026) and `engine/test/rules/damage-and-game-end.test.ts` (an unscripted [Trigger] card: OP03-026 replaced by OP01-037).

No engine bugs found. No `DECK_RULES` entry needed (no "any number of this card" in this group).

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| QA-OP03 Q11 | OP03-027 | engine/test/cards/OP03-027.test.ts | QA-OP03 Q11: with a Leader that is not {East Blue}, no [Buchi] is played even with none on the field |
| QA-OP03 Q12 | OP03-028 | engine/test/cards/OP03-028.test.ts | [On Play] mode 1: sets up to 1 {East Blue} Character with a cost of 6 or less as active |
| QA-OP03 Q13 | OP03-028 | engine/test/cards/OP03-028.test.ts | mode 2: rests this Character and up to 1 opponent Character (QA-OP03 Q13: Jango must be rested) |
| QA-OP03 Q14 | OP03-033 | engine/test/cards/OP03-033.test.ts | QA-OP03 Q14: with another Leader the [Trigger] may still be activated; the card is trashed, not played |
| QA-OP03 Q15 | OP03-036 | engine/test/cards/OP03-036.test.ts | QA-OP03 Q15: "your [Kuro] cards" includes your Leader [Kuro] |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-03 | OP03-018 Fire Fist | "K.O. up to 1 of your opponent's Characters with 5000 power or less and up to 1 of your opponent's Characters with 4000 power or less" | Two different Characters, chosen one after the other, the 5000 one first; the second pick excludes the first | One simultaneous choice of both targets | engine/test/cards/OP03-018.test.ts |
| OP-03 | OP03-027 Sham | "if you don't have [Buchi], play up to 1 [Buchi] from your hand" | No Character named [Buchi] on your field, read after the rest and independent of whether a Character was rested | The play depends on the rest having happened, or [Buchi] is read before the rest | engine/test/cards/OP03-027.test.ts |
| OP-03 | OP03-028 Jango | "Set up to 1 of your {East Blue} type Leader or Character cards with a cost of 6 or less as active" | An {East Blue} Leader is eligible (a Leader has no cost, M6b-Q48); either mode may be chosen even when it does nothing | The cost limit excludes the Leader | engine/test/cards/OP03-028.test.ts |
| OP-03 | OP03-020 Striker | "You may rest this Stage: If your Leader is [Portgas.D.Ace], look at 5 ..." | The If is after the cost colon, an effect condition: with another Leader the 2 DON!! and the Stage are still rested | The If gates the activation | engine/test/cards/OP03-020.test.ts |
| OP-03 | OP03-039 One, Two, Jango | "Rest up to 1 ... with a cost of 1 or less. Then, up to 1 of your Characters gains +1000 power" | "Then" only orders the steps: the +1000 is given even when nothing was rested | The buff needs the rest to have happened | engine/test/cards/OP03-039.test.ts |
| OP-03 | OP03-030 Nami | "reveal up to 1 green {East Blue} type card other than [Nami]" | Any card category (Character, Event, Stage) that is green with the exact type {East Blue} | Characters only | engine/test/cards/OP03-030.test.ts |
