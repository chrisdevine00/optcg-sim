# OP-04 scripting, group 4 of 5: readings

Started 2026-12-19 11:04 EST; finished 2026-12-19 11:19 EST.

Cards (20): OP04-071, 072, 073, 074, 075, 076, 079, 080, 081, 082, 084, 085, 088, 089, 090, 091, 092, 093, 094, 095. All have a `verified: true` override (read against Limitless by hand, 2026-12-18; no difference from the data text found, the official-list name and type fixes of OP04-071, -072 and -088 confirmed). None left unscripted. OP04-089 is keyword-only: an override with `keywords: ["Blocker"]`, no script (a test covers the block). Gaps used: none. One line per reading, with the card text.

- **OP04-071 Mr.4(Babe)** "[On Your Opponent's Attack] DON!! −1: This Character gains [Blocker] and +1000 power during this battle." `onOpponentAttack`, cost `donMinus 1`; both grants `battle`; the [Blocker] is gained before the Block Step, so he may block the attack that triggered it (R17). Not once per turn.
- **OP04-072 Mr.5(Gem)** "[On Your Opponent's Attack] [Once Per Turn] DON!! −2 ... You may rest this Character: K.O. up to 1 of your opponent's Characters with a cost of 4 or less." One cost list: `donMinus 2` and `restSelf` (a rested Mr.5 or fewer than 2 DON!! cannot pay); the K.O. is "up to 1" and may be left empty after the costs.
- **OP04-073 Mr.13 & Ms.Friday** "[Activate: Main] You may trash this Character and 1 of your Characters with a type including "Baroque Works": Add up to 1 DON!! card ... set it as active." Cost `trashSelf` and a trash of exactly 1 other Character (`isSelf: false`, substring type, so a second Mr.13 qualifies); a lone candidate is taken without a pick; neither trash is a K.O. (R18). "[Trigger] Play this card" is `play self`.
- **OP04-074 Colors Trap** "[Counter] DON!! −1: ... +1000 power during this battle. Then, rest up to 1 of your opponent's Characters with a cost of 4 or less." Two independent "up to 1" picks. The DON!! −1 is asked as an optional cost, then which DON!! to return.
- **OP04-075 Nez-Palm Cannon** "[Counter] ... +6000 ... Then, if you have 2 or less Life cards, add up to 1 DON!! card from your DON!! deck and rest it." The Life test is public and independent of whether a card got the +6000 (the "if" is not about "that card").
- **OP04-076 Weakness...Is an Unforgivable Sin.** "[Counter] DON!! −1: ... +1000 power during this turn." Duration is the turn, not the battle.
- **OP04-079 Orlumbus** "[Activate: Main] [Once Per Turn] Give up to 1 of your opponent's Characters −4 cost ... and trash 2 cards from the top of your deck. Then, K.O. 1 of your [Dressrosa] type Characters." Exactly 1 own {Dressrosa} Character, Orlumbus himself a candidate (R19); mandatory (Q46); a Character that cannot be K.O.'d may be chosen and stays (Q45); the mill is mandatory (Q47).
- **OP04-080 Gyats** "[On Play] Up to 1 of your [Dressrosa] type Characters can also attack active Characters during this turn." `canAttackActive` on Characters only (Gyats himself may be chosen).
- **OP04-081 Cavendish** "[DON!! x1] This Character can also attack active Characters. [When Attacking] You may rest your Leader: K.O. up to 1 ... cost 1 or less. Then, trash 2 cards from the top of your deck." Permanent with `donGiven 1`; the Leader rest is the cost; the mill is mandatory once activated (Q48) and is not tied to a K.O. having happened.
- **OP04-082 Kyros** "If this Character would be K.O.'d, you may rest your Leader or 1 [Corrida Coliseum] instead. [On Play] If your Leader is [Rebecca], K.O. up to 1 ... cost 1 or less. Then, trash 1 card from the top of your deck." Replacement of any K.O. (battle and effect), optional, no Once Per Turn; the rested card is one active Leader or active Stage named [Corrida Coliseum] (R20). The mill is inside the Rebecca condition and mandatory (Q49; R21).
- **OP04-084 Stussy** "[On Play] Look at 3 cards ... play up to 1 Character card with a type including "CP" other than [Stussy] and a cost of 2 or less. Then, trash the rest." `lookAtTop` taking to `play`; substring type; the pick is asked at max 0 when nothing qualifies.
- **OP04-085 Suleiman** "[On Play]/[When Attacking] If your Leader has the [Dressrosa] type, give up to 1 ... −2 cost during this turn. Then, trash 1 card from the top of your deck." Both timings in one ability; the mill is inside the Leader condition (R21) and mandatory (Q51).
- **OP04-088 Hajrudin** "[Activate: Main] You may rest your 1 Leader: Give up to 1 of your opponent's Characters −4 cost during this turn." Cost `rest` Leader; not once per turn. Types {Giant}, {Dressrosa}, {New Giant Pirates} confirmed (data fix).
- **OP04-089 Bartolomeo** "[Blocker]" keyword only, no script.
- **OP04-090 Monkey.D.Luffy** "This Character can also attack active Characters. [Activate: Main] [Once Per Turn] You may return 7 cards from your trash to the bottom of your deck in any order: Set this Character as active. Then, this Character will not become active in your next Refresh Phase." Permanent `canAttackActive`; cost a move of exactly 7 trash cards to the deck bottom (the owner orders them, Q61); `setActive` then `skipRefresh`, both unconditional ("Then" is not "If you do", as OP18-029).
- **OP04-091 Leo** "[On Play] You may rest your 1 Leader: If your Leader has the [Dressrosa] type, K.O. up to 1 ... cost 1 or less. Then, trash 2 cards from the top of your deck." The "If" follows the colon: the Leader is rested whatever its type; the K.O. and mill are inside the condition; the mill is mandatory (Q52).
- **OP04-092 Rebecca** "[On Play] Look at 3 cards ...; reveal up to 1 [Dressrosa] type card other than [Rebecca] and add it to your hand. Then, trash the rest." Any category with type {Dressrosa}; excluded by exact name; the rest trashed.
- **OP04-093 Gum-Gum King Kong Gun** "[Main] Up to 1 of your [Dressrosa] type Characters gains +6000 power during this turn. Then, if you have 15 or more cards in your trash, that card gains [Double Attack] during this turn." The chosen Character is bound and gets the keyword (R23); the Event is already in the trash while it resolves and counts (Q53). "[Trigger] Draw 3 cards and trash 2 cards from your hand."
- **OP04-094 Trueno Bastardo** "[Main] Choose up to 1 of your opponent's Characters with a cost of 4 or less and K.O. it. If you have 15 or more cards in your trash, choose up to 1 ... cost of 6 or less instead." An if/else on the trash count (public); the Event counts (Q54). "[Trigger] You may rest your Leader: K.O. up to 1 ... cost 5 or less": the Leader rest is paid on activating the [Trigger]; a rested Leader cannot activate it.
- **OP04-095 Barrier!!** "[Counter] ... +2000 power during this battle. Then, if you have 15 or more cards in your trash, that card gains an additional +2000 power during this battle." Same card only (Q56); the Event counts (Q55). "[Trigger] Draw 2 cards and trash 1 card from your hand."

Test notes: the {Dressrosa} Leader is OP04-039 (Rebecca), used for the Rebecca and Dressrosa conditions; the {Baroque Works} Leader ST03-001 and Mr.9 (OP14-095) for the Baroque Works cards. The [Trigger] of OP04-094 is tested with a custom opposing board. Data note: `cards/data` (OP-04.json, manifest.json) is regenerated by `npm run cards:update` from the new overrides and left for the lead to commit after merging.

No engine bugs found.

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| Q45 | OP04-079 | engine/test/cards/OP04-079.test.ts | QA-OP04 Q45: a Character that cannot be K.O.'d by effects may be chosen and stays |
| Q46 | OP04-079 | engine/test/cards/OP04-079.test.ts | QA-OP04 Q46: with Orlumbus the only {Dressrosa} Character the K.O. is mandatory and hits him |
| Q47 | OP04-079 | engine/test/cards/OP04-079.test.ts | QA-OP04 Q47: the 2-card deck trash is mandatory even when no opposing Character is chosen |
| Q48 | OP04-081 | engine/test/cards/OP04-081.test.ts | QA-OP04 Q48: "up to 1" may take nobody, but the 2-card deck trash is mandatory |
| Q49 | OP04-082 | engine/test/cards/OP04-082.test.ts | QA-OP04 Q49: "up to 1" may take nobody, but the deck trash is mandatory |
| Q51 | OP04-085 | engine/test/cards/OP04-085.test.ts | QA-OP04 Q51: "up to 1" may take nobody, but the deck trash is mandatory |
| Q52 | OP04-091 | engine/test/cards/OP04-091.test.ts | QA-OP04 Q52: "up to 1" may take nobody, but the 2-card deck trash is mandatory |
| Q53 | OP04-093 | engine/test/cards/OP04-093.test.ts | QA-OP04 Q53: with 14 cards in the trash plus this Event (15), the Character gains [Double Attack] |
| Q54 | OP04-094 | engine/test/cards/OP04-094.test.ts | QA-OP04 Q54: with 14 in the trash plus this Event (15) cost 6 or less may be chosen |
| Q55 | OP04-095 | engine/test/cards/OP04-095.test.ts | QA-OP04 Q55: with 14 in the trash plus this Event (15), one card gets +4000 in total |
| Q56 | OP04-095 | engine/test/cards/OP04-095.test.ts | QA-OP04 Q56: two cards cannot be chosen; the additional +2000 goes to the same Character |
| Q61 | OP04-090 | engine/test/cards/OP04-090.test.ts | the cards go to the bottom of the deck (the engine asks no order from the opponent; the owner orders) |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-04 | OP04-071 | "gains [Blocker] and +1000 power during this battle" | He may block the attack that triggered the ability; both last to the end of the battle | none (no Block Step for him) | engine/test/cards/OP04-071.test.ts |
| OP-04 | OP04-073 | "trash this Character and 1 of your Characters with a type including "Baroque Works"" | Another Character; both trashes are one cost, no K.O. | The second Character may be Mr.13 himself | engine/test/cards/OP04-073.test.ts |
| OP-04 | OP04-082 | "you may rest your Leader or 1 [Corrida Coliseum] instead" | Any K.O. cause, battle included; no Once Per Turn; the rested card must be active | Only K.O. by effects | engine/test/cards/OP04-082.test.ts |
| OP-04 | OP04-082 / -085 / -091 | "If ..., X. Then, trash N card(s) from the top of your deck." | The mill is inside the condition (as QA-OP04 Q23 on Machvise) | The mill happens with any Leader | engine/test/cards/OP04-085.test.ts, OP04-082.test.ts, OP04-091.test.ts |
| OP-04 | OP04-093 | "that card gains [Double Attack]" | Only the Character chosen for the +6000; none chosen, none gained | none | engine/test/cards/OP04-093.test.ts |
| OP-04 | OP04-091 | "You may rest your 1 Leader: If your Leader has the [Dressrosa] type, K.O. ..." | The Leader is rested as the cost whatever its type | The cost is offered only with a {Dressrosa} Leader | engine/test/cards/OP04-091.test.ts |
