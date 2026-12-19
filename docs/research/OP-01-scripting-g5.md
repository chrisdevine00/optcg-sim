# OP-01 scripting, group 5 of 5: readings

Started: Sat Dec 19 17:38:16 EST 2026. Finished: Sat Dec 19 18:20:06 EST 2026.

Cards: OP01-097, 099, 100, 101, 102, 104, 106, 108, 109, 111, 112, 113, 114, 115, 116, 117, 118, 119, 121 (19 cards, all `verified: true`, none left unscripted; OP01-100 is keyword-only: an override with `keywords: ["Blocker"]` and no script). Text checked by hand against the Limitless OP-01 text page on 2026-12-19; every card's effect and [Trigger] text matches the data. Printed keywords added by override: OP01-100 and -111 [Blocker], OP01-121 [Double Attack] and [Banish]. OP01-116's override (audit fix) was already verified. No engine gap was needed. One line per reading, with the card text.

- **OP01-097 Queen** "[On Play] DON!! -1: This Character gains [Rush] during this turn. Then, give up to 1 of your opponent's Characters -2000 power during this turn." The DON!! -1 is the cost (optional); declined, neither half happens. The -2000 is "up to 1", Characters only.
- **OP01-099 Kurozumi Semimaru** "{Kurozumi Clan} type Characters other than your [Kurozumi Semimaru] cannot be K.O.'d in battle." (audit R17) Both players' {Kurozumi Clan} Characters are protected; only your own Semimaru is excluded (an opposing Semimaru is protected by yours). Two `restrict` entries express it. Effects still K.O.
- **OP01-100 Kurozumi Higurashi** "[Blocker]" Override keyword only, no script.
- **OP01-101 Sasaki** "[DON!! x1] [When Attacking] You may trash 1 card from your hand: Add up to 1 DON!! card from your DON!! deck and rest it." `donGiven: 1` is 1 or more. Cost is an exact hand trash (QA-OP01 Q82, Q83); the DON!! enters rested.
- **OP01-102 Jack** "[When Attacking] DON!! -1: Your opponent trashes 1 card from their hand." The opponent chooses the card (QA-OP01 Q85 is about face-down selection); the cost is optional (Q84).
- **OP01-104 Speed** "[Trigger] Play this card." Trigger only.
- **OP01-106 Basil Hawkins** "[On Play] Add up to 1 DON!! card from your DON!! deck and rest it. [Trigger] Play this card." The [On Play] also fires when he is played by his [Trigger].
- **OP01-108 Hitokiri Kamazo** "[On K.O.] DON!! -1: K.O. up to 1 of your opponent's Characters with a cost of 5 or less." Optional cost (QA-OP01 Q88); Characters only, current cost.
- **OP01-109 Who's.Who** "[DON!! x1] [Your Turn] If you have 8 or more DON!! cards on your field, this Character gains +1000 power." A permanent with `donGiven: 1`, `yourTurn` and the count of every DON!! on your field, given and rested included (QA-OP01 Q89).
- **OP01-111 Black Maria** "[Blocker] [On Block] DON!! -1: This Character gains +1000 power during this turn." `thisTurn`, not just the battle.
- **OP01-112 Page One** "[Activate: Main] [Once Per Turn] DON!! -1: This Character can also attack your opponent's active Characters during this turn." `canAttackActive` thisTurn on itself. It is not Rush (QA-OP01 Q90); an activate cost is not optional.
- **OP01-113 Holedem** "[On K.O.] Add up to 1 DON!! card from your DON!! deck and rest it." Fires on any K.O., either turn; "up to 1" may add none (QA-OP01 Q91).
- **OP01-114 X.Drake** "[On Play] DON!! -1: Your opponent trashes 1 card from their hand." The opponent chooses (QA-OP01 Q93); playable with an empty opposing hand (Q92).
- **OP01-115 Elephant's Marchoo** "[Main] K.O. up to 1 of your opponent's Characters with a cost of 2 or less, then add up to 1 DON!! card from your DON!! deck and set it as active. [Trigger] Activate this card's [Main] effect." "Then" is sequential: the DON!! is added even if nobody is K.O.'d. Usable with an empty DON!! deck (QA-OP01 Q94).
- **OP01-116 Artificial Devil Fruit SMILE** "[Main] Look at 5 cards from the top of your deck; play up to 1 "SMILE" type Character card with a cost of 3 or less. Then, place the rest at the bottom of your deck in any order." As EB01-009: the exact type {SMILE}, played active; none playable: all 5 go to the bottom (QA-OP01 Q95); the played card's [On Play] activates (Q96).
- **OP01-117 Sheep's Horn** "[Main] DON!! -1: Rest up to 1 of your opponent's Characters with a cost of 6 or less." Optional Event cost; Characters only.
- **OP01-118 Ulti-Mortar** "[Counter] DON!! -2: Up to 1 of your Leader or Character cards gains +2000 power during this battle. Then, draw 1 card." The draw is mandatory once the cost is paid, even when nobody is boosted (QA-OP01 Q97). [Trigger] adds 1 active DON!!.
- **OP01-119 Thunder Bagua** "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then, if you have 2 or less Life cards, add up to 1 DON!! card from your DON!! deck and rest it." Colon-less "if" (DECISIONS 2026-11-24): checked when it resolves, after the boost; 0 Life counts; usable with an empty DON!! deck (QA-OP01 Q98).
- **OP01-121 Yamato** "Also treat this card's name as [Kouzuki Oden] according to the rules. [Double Attack] [Banish]" (audit R18) `alsoNamed` plus keywords, `abilities: []`.

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| QA-OP01 Q82 | OP01-101 | engine/test/cards/OP01-101.test.ts | QA-OP01 Q82: with an empty hand the attack still happens, the cost cannot be paid |
| QA-OP01 Q83 | OP01-101 | engine/test/cards/OP01-101.test.ts | QA-OP01 Q83: the cost can be paid with an empty DON!! deck (nothing is added) |
| QA-OP01 Q84 | OP01-102 | engine/test/cards/OP01-102.test.ts | QA-OP01 Q84: the DON!! -1 may be declined; nothing is trashed |
| QA-OP01 Q88 | OP01-108 | engine/test/cards/OP01-108.test.ts | QA-OP01 Q88: the cost can be declined; nothing is K.O.'d and no DON!! returns |
| QA-OP01 Q89 | OP01-109 | engine/test/cards/OP01-109.test.ts | [DON!! x1][Your Turn] with 8 DON!! on the field it gains +1000 (the given DON!! counts: QA-OP01 Q89) |
| QA-OP01 Q90 | OP01-112 | engine/test/cards/OP01-112.test.ts | QA-OP01 Q90: played this turn it still cannot attack (it is not [Rush]) |
| QA-OP01 Q91 | OP01-113 | engine/test/cards/OP01-113.test.ts | QA-OP01 Q91: "up to 1", the DON!! may be left in the deck |
| QA-OP01 Q92 | OP01-114 | engine/test/cards/OP01-114.test.ts | QA-OP01 Q92: playable with the opponent's hand empty; the cost may be paid, nothing happens |
| QA-OP01 Q93 | OP01-114 | engine/test/cards/OP01-114.test.ts | [On Play] DON!! -1: the opponent trashes 1 card from their hand, their choice (QA-OP01 Q93) |
| QA-OP01 Q94 | OP01-115 | engine/test/cards/OP01-115.test.ts | QA-OP01 Q94: usable with an empty DON!! deck (the K.O. still happens) |
| QA-OP01 Q95 | OP01-116 | engine/test/cards/OP01-116.test.ts | QA-OP01 Q95: with no {SMILE} Character of cost 3 or less, all 5 cards go to the bottom |
| QA-OP01 Q96 | OP01-116 | engine/test/cards/OP01-116.test.ts | the Character is played active and its [On Play] activates (QA-OP01 Q96) |
| QA-OP01 Q97 | OP01-118 | engine/test/cards/OP01-118.test.ts | QA-OP01 Q97: the draw is mandatory even when nobody is boosted |
| QA-OP01 Q98 | OP01-119 | engine/test/cards/OP01-119.test.ts | QA-OP01 Q98: usable with an empty DON!! deck (the boost still applies) |

QA-OP01 Q85 (Jack, face-down choice from the opponent's hand) is a presentation ruling: the opponent picks the card (OP01-102 test 1, a 'choose' decision for p2).

## Stand-in fixes

OP01-104 Speed is used in 80 files (45 test files plus helper files). One test changed behaviour: `engine/test/independent/cards/OP07-083.test.ts` (control test: Speed was a Life card with a now-scripted [Trigger]; `withAbilities(state, 'OP01-104', [])` added, the test checks the same thing). All other test files naming any card of this group pass unchanged.

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-01 | OP01-099 | "other than your [Kurozumi Semimaru]" | Both players' {Kurozumi Clan} Characters are protected; only the controller's own Semimaru is excluded, so an opposing Semimaru is protected by yours | Only the controller's {Kurozumi Clan} Characters are protected | engine/test/cards/OP01-099.test.ts |
| OP-01 | OP01-112 | "[Activate: Main] ... DON!! -1: ... can also attack your opponent's active Characters" | Applies to itself for the turn; a Character played this turn still cannot attack (QA Q90) | none | engine/test/cards/OP01-112.test.ts |
| OP-01 | OP01-111 | "gains +1000 power during this turn" | `thisTurn` duration, not battle only | battle only | engine/test/cards/OP01-111.test.ts |
