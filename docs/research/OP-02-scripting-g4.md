# OP-02 scripting, group 4: readings

Started: Sat Dec 19 14:52:56 EST 2026. Finished: Sat Dec 19 15:12:00 EST 2026.

Cards: OP02-075, 076, 078, 079, 081, 082, 083, 085, 086, 087, 089, 090, 091, 092, 094, 095, 096, 098, 099 (19 cards, all `verified: true` against the Limitless OP-02 text page read by hand on 2026-12-19; no data fix needed, the effect and [Trigger] text match `cards/data`). 18 scripted. OP02-081 Domino is [Blocker] only: a verified override with `keywords: ["Blocker"]` and no script, as the audit says. Printed keywords: OP02-081 and -086 [Blocker], OP02-087 [Double Attack]; OP02-095's [Banish] is granted, not printed. No engine gap used. No Any-number-in-deck card in this group.

- **OP02-075 Shiki** (no effect text) "[Trigger] DON!! -1: Play this card." As OP04-067 without the Blocker; the DON!! -1 is a cost, declining puts the card in the hand.
- **OP02-076 Shiryu** "[On Play] DON!! -1: K.O. up to 1 of your opponent's Characters with a cost of 1 or less." As EB03-036 with a cost filter; `donMinus` is the optional cost (asked, may be declined).
- **OP02-078 Daifugo** "[On Play] DON!! -2: Play up to 1 [SMILE] type Character card other than [Daifugo] with a cost of 3 or less from your hand." Exact type {SMILE}; the pick is on public facts and asked at max 0; played free.
- **OP02-079 Douglas Bullet** "[On Play] DON!! -1: Rest up to 1 of your opponent's Characters with a cost of 4 or less."
- **OP02-081 Domino** "[Blocker]". Override only.
- **OP02-082 Byrnndi World** "[Activate: Main] DON!! -8: This Character gains +792000 power during this turn." Q59: the number is right.
- **OP02-083 Hannyabal** "[On Play] Look at 5 ... reveal up to 1 purple [Impel Down] type card other than [Hannyabal] ... place the rest at the bottom in any order." Filter: Purple, type, not name Hannyabal (OP08-034 shape).
- **OP02-085 Magellan** "[On Play] DON!! -1: Your opponent returns 1 DON!! ... [Opponent's Turn] When this Character is K.O.'d, your opponent returns 2 DON!! ..." `returnDon` `player: 'opponent'`: they choose which (Q61), given DON!! included (Q60); the K.O. ability is an `onKO` with `opponentsTurn` (R14).
- **OP02-086 Minokoala / OP02-087 Minotaur** "[On K.O.] If your Leader has the [Impel Down] type, add up to 1 DON!! card from your DON!! deck and rest it." As EB01-036; effect `if` on the Leader type, "up to 1" is an option choice.
- **OP02-089 Judgment of Hell** "[Counter] DON!! -1: Give up to a total of 2 of your opponent's Leader or Character cards -3000 power ... [Trigger] If your opponent has 6 or more DON!! cards on their field, your opponent returns 1 DON!!". One `power` over a pick of up to 2 distinct cards (Q62 to Q64; EB01-053 shape); `costOptional` on the Counter as EB01-038. The Trigger's "If" has no cost colon, so it is an effect `if` on the public DON!! count.
- **OP02-090 Hydra** "[Main] DON!! -1: Give up to 1 of your opponent's Characters -3000 power during this turn." Trigger as OP02-089 (Q67, Q68).
- **OP02-091 Venom Road** "[Main] Add up to 1 DON!! card from your DON!! deck and set it as active." As OP14-063's add; Trigger as OP02-089 (Q69, Q70).
- **OP02-092 Impel Down** "[Activate: Main] You may trash 1 card from your hand and rest this Stage: Look at 3 ..." As OP05-021 with {Impel Down}; both costs.
- **OP02-094 Isuka** "[DON!! x1] [Once Per Turn] When this Character battles and K.O.'s your opponent's Character, set this Character as active." As OP04-086: `koed` of an opposing Character in a battle with this card, `donGiven: 1` read when the K.O. happens, once per turn.
- **OP02-095 Onigumo** "If there is a Character with a cost of 0, this Character gains [Banish]." Permanent conditional grant over a Character of either player (R6); current cost, so a cost-reduced Character counts.
- **OP02-096 Kuzan** "[On Play] Draw 1 card. [When Attacking] Give up to 1 of your opponent's Characters -4 cost during this turn." As ST06-008's cost shape; cost floors at 0.
- **OP02-098 Koby / OP02-099 Sakazuki** "[On Play] You may trash 1 card from your hand: K.O. up to 1 of your opponent's Characters with a cost of 3 (5) or less." As OP03-115 without the Trigger filter; "up to 1" may K.O. nothing after the cost is paid.

Test notes: OP02-084 ({Impel Down}, purple, `V.c1`), OP02-088 and OP02-053 (blue {Impel Down}) are the deck cards in the OP02-083 and OP02-092 tests; OP02-077, -080 and OP01-107 (`V.c3`, `V.c2`, `V.c5`) are the {SMILE} cards in OP02-078. `engine/test/cards/helpers-op02g4.ts` is the shared [Trigger] position for OP02-089 to -091. When every returned DON!! is the same kind (all active) the engine returns it without asking the opponent; the choice appears when they have rested or given DON!!. No stand-in test needed a change.

No engine bugs found.

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| 59 | OP02-082 | engine/test/cards/OP02-082.test.ts | [Activate: Main] DON!! -8: gains +792000 power during this turn (QA-OP02 Q59: the number is right) |
| 60 | OP02-085 | engine/test/cards/OP02-085.test.ts | a DON!! given to their Character may be the one returned (QA-OP02 Q60) |
| 61 | OP02-085 | engine/test/cards/OP02-085.test.ts | [On Play] DON!! -1: your opponent returns 1 DON!! from their field and chooses which (QA-OP02 Q61) |
| 62 | OP02-089 | engine/test/cards/OP02-089.test.ts | [Counter] DON!! -1: gives 1 Leader and 1 Character -3000 power this turn (QA-OP02 Q62) |
| 63 | OP02-089 | engine/test/cards/OP02-089.test.ts | may choose 2 Characters (QA-OP02 Q63) |
| 64 | OP02-089 | engine/test/cards/OP02-089.test.ts | cannot choose 1 Character twice for -6000 (QA-OP02 Q64) |
| 65 | OP02-089 | engine/test/cards/OP02-089.test.ts | [Trigger] a DON!! given to their Leader may be returned (QA-OP02 Q65) |
| 66 | OP02-089 | engine/test/cards/OP02-089.test.ts | [Trigger] with 6 or more opposing DON!!: the opponent returns 1 (QA-OP02 Q66: they choose) |
| 67 | OP02-090 | engine/test/cards/OP02-090.test.ts | [Trigger] a DON!! given to their Leader may be returned (QA-OP02 Q67) |
| 68 | OP02-090 | engine/test/cards/OP02-090.test.ts | [Trigger] with 6 or more opposing DON!!: the opponent returns 1 and chooses which (QA-OP02 Q67, Q68) |
| 69 | OP02-091 | engine/test/cards/OP02-091.test.ts | [Trigger] a DON!! given to their Leader may be returned (QA-OP02 Q69) |
| 70 | OP02-091 | engine/test/cards/OP02-091.test.ts | [Trigger] with 6 or more opposing DON!!: the opponent returns 1 and chooses which (QA-OP02 Q69, Q70) |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-02 | OP02-085 Magellan (audit R14) | "[Opponent's Turn] When this Character is K.O.'d" | Any cause, battle included, resolving as an [On K.O.] on the opponent's turn; the opponent returns as many as they have, up to 2 | Effect K.O.s only | engine/test/cards/OP02-085.test.ts |
| OP-02 | OP02-095 Onigumo (audit R6) | "If there is a Character with a cost of 0" | A Character of either player, this one included, read live | The opponent's Characters only | engine/test/cards/OP02-095.test.ts |
| OP-02 | OP02-094 Isuka (audit R22 shape) | "When this Character battles and K.O.'s your opponent's Character" | A K.O. in a battle this Character was in; [DON!! x1] read when the K.O. happens | Any K.O. by this Character | engine/test/cards/OP02-094.test.ts |
