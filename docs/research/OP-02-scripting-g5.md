# OP-02 scripting, group 5: readings

Started: Sat Dec 19 15:13:00 EST 2026. Finished: Sat Dec 19 15:33:42 EST 2026.

Cards: OP02-100, 101, 102, 103, 104, 105, 106, 108, 110, 111, 112, 113, 114, 115, 117, 118, 119, 120, 121 (19 cards). All have a `verified: true` override, read by hand against the Limitless OP-02 text page and the card pages of OP02-110 and OP02-115 on 2026-12-19 (the official list is cited as the cross-check source; text, costs and types agree with `cards/data`, nothing changed but the OP02-112 name that was already fixed). 18 are scripted; OP02-108 Donquixote Rosinante is [Blocker] only, so it has a verified override with `keywords: ["Blocker"]` and no script. Printed keywords: [Blocker] on OP02-108, -110 and -114. No gap card, no engine primitive missing, no "any number of this card in your deck" card in this group.

- **OP02-100 Jango** "If you have [Fullbody], this Character cannot be K.O.'d in battle." A permanent with a live condition (a Character named [Fullbody] you control); the restriction is `cannotBeKOd` by battle only.
- **OP02-101 Strawberry** "[When Attacking] If there is a Character with a cost of 0, your opponent cannot activate the [Blocker] of any Character with a cost of 5 or less during this battle." Colon-less "If": an effect `if` (DECISIONS 2026-11-24) on a Character of either player (R6); the bar is OP01-120's `cannotActivateBlocker` over opposing [Blocker] Characters with cost 5 or less, read at resolution (R11).
- **OP02-102 Smoker** "This Character cannot be K.O.'d by effects. [When Attacking] If there is a Character with a cost of 0, this Character gains +2000 power during this battle." A permanent `cannotBeKOd` by effect (OP03-088); the check is an effect `if` over either side (R6), once (Q73).
- **OP02-103 Sengoku** "[DON!! x1] [When Attacking] Give up to 1 of your opponent's Characters -2 cost during this turn." `donGiven: 1`, `cost` -2 `thisTurn`, as ST10-005's form.
- **OP02-104 Sentomaru** "[Trigger] Play this card." As OP17-107.
- **OP02-105 Tashigi** "[DON!! x1] [When Attacking] Give up to 1 of your opponent's Characters -3 cost during this turn." As OP02-103 with -3.
- **OP02-106 Tsuru** "[On Play] Give up to 1 of your opponent's Characters -2 cost during this turn." As ST06-008 with -2.
- **OP02-108 Donquixote Rosinante** "[Blocker]". Override only.
- **OP02-110 Hina** "[Blocker] [On Block] Select up to 1 of your opponent's Characters with a cost of 6 or less. The selected Character cannot attack during this turn." `restrict` `cannotAttack` `thisTurn` (EB03-059's form) on the chosen Character: a [Rush] one too (Q74), still after it is set active (Q75), the declared attack goes on (Q76). The Q74 test grants [Rush] with `withKeywords` since no vanilla [Rush] Character has a cost of 6 or less.
- **OP02-111 Fullbody** "[When Attacking] If you have [Jango], this card gains +3000 power during this battle." Colon-less "If": an effect `if` on your own [Jango].
- **OP02-112 Bell-mère** "[Activate: Main] You may rest this Character: Give up to 1 of your opponent's Characters -1 cost during this turn. Then, up to 1 of your Leader or Character cards gains +1000 power during this turn." Cost `restSelf`; no `costOptional` (`cards/test/optional-cost.test.ts` forbids it on a non-Event [Activate: Main]: the activation itself is the choice); the +1000 is a separate "Then" step that runs with no opponent Character (Q77).
- **OP02-113 Helmeppo** "[When Attacking] Give up to 1 of your opponent's Characters -2 cost during this turn. Then, if there is a Character with a cost of 0, this Character gains +2000 power during this battle. [Trigger] Play this card." The "Then, if" is an effect `if` after the cost step, either side (R6, Q78), once (Q79); the Trigger as OP17-107.
- **OP02-114 Borsalino** "[Opponent's Turn] This Character gains +1000 power and cannot be K.O.'d by effects. [Blocker]" One permanent with `opponentsTurn`, +1000 and `cannotBeKOd` by effect (R15).
- **OP02-115 Monkey.D.Garp** "[DON!! x2] [When Attacking] K.O. up to 1 of your opponent's Characters with a cost of 0." `donGiven: 2`; cost exactly 0 at resolution.
- **OP02-117 Ice Age** "[Main] Give up to 1 of your opponent's Characters -5 cost during this turn. [Trigger] K.O. up to 1 of your opponent's Characters with a cost of 3 or less." Two abilities, each "up to 1".
- **OP02-118 Yasakani Sacred Jewel** "[Counter] You may trash 1 card from your hand: Select up to 1 of your Characters. The selected Character cannot be K.O.'d during this battle. [Trigger] K.O. up to 1 of your opponent's Stages with a cost of 3 or less." `costOptional` Counter (an Event), cost trash exactly 1; plain `cannotBeKOd` with `duration: 'battle'` (R16); the Trigger K.O.s a Stage (`from: 'stage'`).
- **OP02-119 Meteor Volcano** "[Main] K.O. up to 1 of your opponent's Characters with a cost of 1 or less. [Trigger] Draw 2 cards and trash 1 card from your hand." The trash is mandatory and may take a card just drawn.
- **OP02-120 Uta** "[On Play] DON!! -2 (...): Your Leader and all of your Characters gain +1000 power until the start of your next turn." Cost `donMinus` 2 (asked as an optional cost); `power` over your Leader and Characters, `untilStartOfYourNextTurn` (R21, Q80).
- **OP02-121 Kuzan** "[Your Turn] Give all of your opponent's Characters -5 cost. [On Play] K.O. up to 1 of your opponent's Characters with a cost of 0." A permanent on `yourTurn` as OP04-020; the [On Play] sees the -5 at once, so a Character with a base cost of 5 or less is a target (Q83); field Characters only (Q81); the modifiers sum before the floor (Q82).

Test notes: OP02-100 and OP02-111 use each other as [Jango] and [Fullbody]. Cost 0 is made with a cost modifier on a vanilla (`lower` in `engine/test/cards/helpers-op02g5.ts`) since no vanilla has a printed cost of 0. QA-OP03 Q37 (OP03-091 Helmeppo with this Kuzan) is in `OP02-121.test.ts`, guarded by `it.runIf` on OP03-091 being scripted: it is skipped on this branch (OP03-091 and its `setCost` primitive are on `cards/OP-03`) and runs once the OP-03 fix round merges; I ran it in a throwaway merge of `cards/OP-03` and it passes (7 of 7 in the file, 88 of 88 across the group). No stand-in test of another card used these cards as a stand-in.

No engine bugs found.

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| 73 | OP02-102 | engine/test/cards/OP02-102.test.ts | two Characters with a cost of 0 give +2000, not +4000 (Q73) |
| 74 | OP02-110 | engine/test/cards/OP02-110.test.ts | Q74: a chosen active Character with [Rush] cannot attack |
| 75 | OP02-110 | engine/test/cards/OP02-110.test.ts | Q75: a rested Character chosen still cannot attack after it is set active |
| 76 | OP02-110 | engine/test/cards/OP02-110.test.ts | Q76: choosing the attacker itself: the declared attack goes on and Hina is K.O.d by the 7000 |
| 77 | OP02-112 | engine/test/cards/OP02-112.test.ts | Q77: with no opponent Character the +1000 is still given |
| 78 | OP02-113 | engine/test/cards/OP02-113.test.ts | Q78: another Character with a cost of 0 counts, not only the one just reduced |
| 79 | OP02-113 | engine/test/cards/OP02-113.test.ts | Q79: two Characters with a cost of 0 give +2000, not +4000 |
| 80 | OP02-120 | engine/test/cards/OP02-120.test.ts | Q80: a Character played after the effect does not gain the +1000 |
| 81 | OP02-121 | engine/test/cards/OP02-121.test.ts | Q81: Character cards in the opponent hand or trash are not given -5 cost |
| 82 | OP02-121 | engine/test/cards/OP02-121.test.ts | Q82: base 6 at 1 under Kuzan, then -2 (to 0): when Kuzan leaves the cost is 4 |
| 83 | OP02-121 | engine/test/cards/OP02-121.test.ts | [On Play]: K.O.s an opponent Character with a cost of 0, its own -5 included (Q83) |
| QA-OP03 37 | OP03-091 (with OP02-121) | engine/test/cards/OP02-121.test.ts | QA-OP03 Q37: base 6 at 1 under Kuzan, set to 0 by [OP03-091 Helmeppo]: Kuzan leaves, it is still 0 (skipped until OP03-091 is merged) |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-02 | OP02-101 Strawberry, OP02-102 Smoker, OP02-113 Helmeppo (audit R6) | "If there is a Character with a cost of 0" | A Character of either player, yours included, read when the effect resolves | The opponent's Characters only | engine/test/cards/OP02-101.test.ts, engine/test/cards/OP02-102.test.ts, engine/test/cards/OP02-113.test.ts |
| OP-02 | OP02-101 Strawberry (audit R11) | "cannot activate the [Blocker] of any Character with a cost of 5 or less during this battle" | The cost is read when [When Attacking] resolves (M6b-Q12); a Character whose cost rises later this battle stays barred | Read when the block is declared | engine/test/cards/OP02-101.test.ts |
| OP-02 | OP02-114 Borsalino (audit R15) | "[Opponent's Turn] This Character gains +1000 power and cannot be K.O.'d by effects." | [Opponent's Turn] covers both clauses | The K.O. protection always | engine/test/cards/OP02-114.test.ts |
| OP-02 | OP02-118 Yasakani Sacred Jewel (audit R16) | "The selected Character cannot be K.O.'d during this battle." | By battle and by effects (plain `cannotBeKOd`), for this battle only | In battle only | engine/test/cards/OP02-118.test.ts |
| OP-02 | OP02-120 Uta (audit R21) | "Your Leader and all of your Characters gain +1000 power until the start of your next turn." | The Leader and the Characters on the field at resolution | None | engine/test/cards/OP02-120.test.ts |
