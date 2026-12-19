# OP-04 scripting, group 5 of 5: readings

Started 2026-12-19 11:05 EST, finished 2026-12-19 11:17 EST (`date`).

Cards: OP04-097, 098, 099, 100, 101, 102, 103, 104, 105, 106, 108, 109, 110, 111, 112, 113, 115, 116, 117 (19 cards, all scripted, all `verified: true`). Each override was cross-checked by reading its Limitless page on 2026-12-18; every text matched the data. OP04-104's attribute fix (Strike) was confirmed by the Limitless page and kept. Pound (OP04-110) gained its printed keyword [Blocker] in the override (it was missing from the data); the other overrides carry `keywords: []` (OP04-108's [Banish] is a conditional grant, not printed). No engine gaps used. No card in this group needs a `DECK_RULES` entry.

- **OP04-097 Otama** "[On Play] Add up to 1 of your opponent's [Animal] or [SMILE] type Characters with a cost of 3 or less to the top of your opponent's Life cards face-up." Move to Life top face-up (OP08-069 shape, `position: 'top'`); the type is Animal or SMILE, current cost 3 or less; "up to 1" may be empty.
- **OP04-098 Toko** "[On Play] You may trash 2 [Land of Wano] type cards from your hand: If you have 1 or less Life cards, add 1 card from the top of your deck to the top of your Life cards." R24: the cost (exactly 2 {Land of Wano} cards) is payable at any Life; the Life count is read after paying; the add is mandatory (exactly 1) when the deck has a card.
- **OP04-099 Olin** "Also treat this card's name as [Charlotte Linlin] according to the rules. [Trigger] If you have 1 or less Life cards, play this card." `rules.alsoNamed`; the Trigger condition reads the Life after the damage (Q57).
- **OP04-100 Capone"Gang"Bege** "[Trigger] Up to 1 of your opponent's Leader or Character cards cannot attack during this turn." Only a [Trigger]; `restrict cannotAttack` this turn on the Leader or a Character.
- **OP04-101 Carmel** "[Your Turn] [On Play] Draw 1 card. [Trigger] Play this card. Then, K.O. up to 1 of your opponent's Characters with a cost of 2 or less." `yourTurn` qualifies the [On Play] (OP07-043): played by the [Trigger] on the opponent's turn it draws nothing. The K.O. follows the play in order.
- **OP04-102 Kin'emon** "[Activate: Main] [Once Per Turn] (1) You may add 1 card from the top or bottom of your Life cards to your hand: Set this Character as active." Costs: rest 1 DON!! and Life to hand (top or bottom, not damage, no [Trigger]).
- **OP04-103 Kouzuki Hiyori** "[On Play] Up to 1 of your [Land of Wano] type Leader or Character cards gains +1000 power during this turn. [Trigger] Play this card." Hiyori is {Land of Wano} and may target herself.
- **OP04-104 Sanji** "[Blocker] [Trigger] You may trash 1 card from your hand: Play this card." Attribute Strike.
- **OP04-105 Charlotte Amande** "[Activate: Main] [Once Per Turn] You may trash 1 card with a [Trigger] from your hand: Rest up to 1 of your opponent's Characters with a cost of 2 or less." "With a [Trigger]" is a printed [Trigger] (`hasTrigger`, QA-OP05 Q48 reading).
- **OP04-106 Charlotte Bavarois** "[DON!! x1] If you have less Life cards than your opponent, this Character gains +1000 power." Permanent, `donGiven: 1` and strict less Life; the given DON!! itself still adds its own +1000 on your turn. [Trigger] trash 1: play.
- **OP04-108 Charlotte Moscato** "[DON!! x1] This Character gains [Banish]." Permanent grant with `donGiven: 1`; [Trigger] trash 1: play.
- **OP04-109 Tonoyasu** "[Activate: Main] You may trash this Character: Up to 1 of your [Land of Wano] type Leader or Character cards gains +3000 power during this turn." The cost is `trashSelf`; the "up to 1" may be left empty after it was paid (OP14-046).
- **OP04-110 Pound** "[Blocker] [On K.O.] Add up to 1 of your opponent's Characters with a cost of 3 or less to the top or bottom of your opponent's Life cards face-up." You choose the end of the Life.
- **OP04-111 Hera** "[Activate: Main] You may trash 1 of your [Homies] type Characters other than this Character and rest this Character: Set up to 1 of your [Charlotte Linlin] Characters as active. [Trigger] Play this card." Cost: trash exactly 1 other {Homies} Character (`isSelf: false`; the lone candidate is taken without a pick) plus `restSelf`; the target is by name, so [Olin] qualifies (alsoNamed). Q58: two Heras may trash each other.
- **OP04-112 Yamato** "[On Play] K.O. up to 1 of your opponent's Characters with a cost equal to or less than the total of your and your opponent's Life cards. Then, if you have 1 or less Life cards, add up to 1 card from the top of your deck to the top of your Life cards." `life: 'both'` read when the effect resolves; the second sentence is its own condition read after the K.O.; the engine asks the "up to 1" card as a yes/no.
- **OP04-113 Rabiyan** "[Trigger] Play this card." Only a [Trigger].
- **OP04-115 Gun Modoki** "[Main] You may add 1 card from the top or bottom of your Life cards to your hand: Up to 1 of your [Land of Wano] type Characters gains [Double Attack] during this turn. [Trigger] Up to 1 of your Leader or Character cards gains +1000 power during this turn." `costOptional`; Characters only (not the Leader).
- **OP04-116 Diable Jambe Joue Shot** "[Counter] Up to 1 of your Leader or Character cards gains +6000 power during this battle. Then, if you and your opponent have a total of 4 or less Life cards, K.O. up to 1 of your opponent's Characters with a cost of 2 or less. [Trigger] Draw 1 card." "Then, if" is its own condition (ST29-017): the K.O. does not depend on the boost being used.
- **OP04-117 Heavenly Fire** "[Main] Add up to 1 of your opponent's Characters with a cost of 3 or less to the top or bottom of your opponent's Life cards face-up. [Trigger] You may add 1 card from the top or bottom of your Life cards to your hand: Add up to 1 card from your hand to the top of your Life cards." The Trigger's cost is `lifeToHand`; the hand card is an "up to 1" pick on the hand (no gate on hidden facts, OP08-117).

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| QA-OP04 Q57 | OP04-099 | engine/test/cards/OP04-099.test.ts | QA-OP04 Q57: [Trigger] with 2 Life before the damage (1 after): play this card |
| QA-OP04 Q58 | OP04-111 | engine/test/cards/OP04-111.test.ts | QA-OP04 Q58: with two Heras, one may trash the other |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-04 | OP04-098 Toko | "You may trash 2 [Land of Wano] type cards from your hand: If you have 1 or less Life cards, add 1 card from the top of your deck" | Cost payable at any Life; the Life count is read after it; the add is mandatory (R24) | The cost is offered only at 1 or less Life | engine/test/cards/OP04-098.test.ts |
| OP-04 | OP04-105 Charlotte Amande | "trash 1 card with a [Trigger] from your hand" | A card with a printed [Trigger] (hasTrigger) | Also cards that gain a [Trigger] | engine/test/cards/OP04-105.test.ts |
| OP-04 | OP04-116 Diable Jambe Joue Shot | "Then, if you and your opponent have a total of 4 or less Life cards, K.O. ..." | The K.O. condition is separate from the boost: it applies even if the boost target was declined | The K.O. needs the boost to have been applied | engine/test/cards/OP04-116.test.ts |
