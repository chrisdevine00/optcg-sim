# OP-01 scripting, group 2 of 4: readings

Started: Sat Dec 19 16:25:21 EST 2026. Finished: see the last line of this file.

Cards: OP01-020, 021, 022, 024, 025, 026, 027, 028, 029, 030, 032, 033, 034, 035, 037, 038, 040, 041, 042, 044 (20 cards, all `verified: true` against Limitless's OP-01 text page and OP01-030's own page, none left unscripted). OP01-025 is keyword-only (`keywords: ["Rush"]`, no script). OP01-044 had no `keywords` in the data: the override adds `["Blocker"]`. OP01-029's override (errata [Trigger]) was already verified. No engine primitive was missing; no engine bug found.

One line per reading, with the card text.

- **OP01-020 Hyogoro** "[Activate: Main] You may rest this Character: Up to 1 of your Leader or Character cards gains +2000 power during this turn." Cost `restSelf` (QA Q15: allowed the turn it is played); the +2000 may go to Hyogoro himself.
- **OP01-021 Franky** "[DON!! x1] This Character can also attack your opponent's active Characters." `canAttackActive` with `donGiven: 1` (as OP02-014); no [Rush] (Q16).
- **OP01-022 Brook** "[DON!! x1] [When Attacking] Give up to 2 of your opponent's Characters −2000 power during this turn." One choice of up to 2 different Characters (Q17); the Leader is not a candidate.
- **OP01-024 Monkey.D.Luffy** "[DON!! x2] This Character cannot be K.O.'d in battle by "Strike" attribute Characters. [Activate: Main] [Once Per Turn] Give this Character up to 2 rested DON!! cards." (R8) `cannotBeKOd` battle `by` a Character with <Strike>: a <Strike> Leader still K.O.s it; effect K.O.s are not stopped (Q18); `donGiven: 2` means 2 or more. (R7) The 0, 1 or 2 rested DON!! come from the cost area and stay rested on Luffy.
- **OP01-025 Roronoa Zoro** "[Rush]" Keyword only, no script.
- **OP01-026 Gum-Gum Fire-Fist Pistol Red Hawk** "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then, K.O. up to 1 of your opponent's Characters with 4000 power or less. [Trigger] Give up to 1 of your opponent's Leader or Character cards −10000 power during this turn." The two steps are independent: declining the +4000 still allows the K.O. The 4000 is the current power when the K.O. resolves. A K.O. of the attacker ends the battle (Q19) and another [Counter] may follow (Q20). Trigger: Leader or Character, no "of yours".
- **OP01-027 Round Table** "[Main] Give up to 1 of your opponent's Characters −10000 power during this turn." Characters only; may go below 0.
- **OP01-028 Green Star Rafflesia** "[Counter] Give up to 1 of your opponent's Leader or Character cards −2000 power during this turn. [Trigger] Activate this card's [Counter] effect." Trigger runs the `counter` ability (`activate` of self), so it resolves as a lowering outside a battle too (as OP10-059 for [Main]).
- **OP01-029 Radical Beam!!** "[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this battle. Then, if you have 2 or less Life cards, that card gains an additional +2000 power. [Trigger] Up to 1 of your Leader or Character cards gains +1000 power during this turn." (R9) EB03-020's shape: the pick is bound, the Life is read when the effect resolves and only that card gets the second +2000; nothing chosen, nothing given. Trigger per the errata (override verified, official list and Limitless).
- **OP01-030 In Two Years!! At the Sabaody Archipelago!!** "[Main] Look at 5 cards from the top of your deck; reveal up to 1 {Straw Hat Crew} type Character card and add it to your hand. Then, place the rest at the bottom of your deck in any order. [Trigger] Activate this card's [Main] effect." Any color (Q21); nothing taken: all 5 to the bottom (Q22); asked at max 0 with no candidate (CR 8-4-4-2). Limitless's OP01-030 page prints "type Character card" (the data matches; the text page alone dropped "Character").
- **OP01-032 Ashura Doji** "[DON!! x1] If your opponent has 2 or more rested Characters, this Character gains +2000 power." A permanent with `donGiven: 1` and a count of the opponent's rested Characters (not their Leader), read at all times (both turns).
- **OP01-033 Izo** "[On Play] Rest up to 1 of your opponent's Characters with a cost of 4 or less." Current cost; Characters only.
- **OP01-034 Inuarashi** "[DON!! x2] [When Attacking] Set up to 1 of your DON!! cards as active." As OP02-029: the count prompt (up to 1), none when no DON!! is rested.
- **OP01-035 Okiku** "[DON!! x1] [When Attacking] [Once Per Turn] Rest up to 1 of your opponent's Characters with a cost of 5 or less." The target of the attack is already declared (Q23); the effect is a plain rest.
- **OP01-037 Kawamatsu** "[Trigger] Play this card." `play` of `self` (OP02-104); no other text.
- **OP01-038 Kanjuro** "[DON!! x1] [When Attacking] K.O. up to 1 of your opponent's rested Characters with a cost of 2 or less. [On K.O.] Your opponent chooses 1 card from your hand; trash that card." (R10) The On K.O. fires on any K.O.; `trashFromHand` of your hand with `chooser: 'opponent'` and `blind` (Q24: face-down, so at random as OP17-075); exactly 1, nothing happens with an empty hand.
- **OP01-040 Kin'emon** "[On Play] If your Leader is [Kouzuki Oden], play up to 1 {The Akazaya Nine} type Character card with a cost of 3 or less from your hand. [DON!! x1] [When Attacking] [Once Per Turn] Set up to 1 of your {The Akazaya Nine} type Character cards with a cost of 3 or less as active." No colon: an effect `if` on the Leader's exact name (OP11-076); Q26: playable with another Leader, the effect does nothing. The pick is asked at max 0 when no card qualifies (a public gate on the Leader, the hand only filters the pick).
- **OP01-041 Kouzuki Momonosuke** "[Activate: Main] (1) (You may rest the specified number of DON!! cards in your cost area) You may rest this Character: Look at 5 cards from the top of your deck; reveal up to 1 {Land of Wano} type card and add it to your hand. Then, place the rest at the bottom of your deck in any order." Costs `restDon: 1` and `restSelf` (Q27: usable the turn played); any category, any color (Q28); nothing taken: all 5 to the bottom (Q29).
- **OP01-042 Komurasaki** "[On Play] (3) (You may rest the specified number of DON!! cards in your cost area.): If your Leader is [Kouzuki Oden], set up to 1 of your {Land of Wano} type Character cards with a cost of 3 or less as active." Optional `restDon: 3`; the If is after the colon, so it is an effect `if` read after the cost is paid (ST12-007): with another Leader the cost may be paid for nothing (Q30). Komurasaki herself (a {Land of Wano}, cost 1) is a candidate.
- **OP01-044 Shachi** "[Blocker] [On Play] If you don't have [Penguin], play up to 1 [Penguin] from your hand." (R11) `none` over your Characters with the exact name (OP10-008); [Shachi & Penguin] is another name and neither counts nor can be played (Q99). Keyword [Blocker] added to the override (the data had none).

## Stand-ins

OP01-037 Kawamatsu is a stand-in with a printed [Trigger]; where a test needed it unscripted, abilities were stripped with `withAbilities` (the check of each test unchanged):

- `engine/test/rules/damage-and-game-end.test.ts`: "E-D8: an unscripted [Trigger] is not offered" (OP01-037 stripped).
- `engine/test/rules/zones-and-play.test.ts`: "Event: an unscripted Event cannot be activated" (OP01-026 stripped).
- `engine/test/qa/qa_op12.test.ts`: OP12-041 Q36, the [Counter]-only Event (OP01-030, the second hand card, stripped).

The other 8 files that name OP01-037 and the files that name OP01-024, -025, -026, -027, -028, -029, -030, -032, -033, -040 and -041 passed unchanged.

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| Q15 | OP01-020 | engine/test/cards/OP01-020.test.ts | QA-OP01 Q15: can be activated the turn it is played |
| Q16 | OP01-021 | engine/test/cards/OP01-021.test.ts | QA-OP01 Q16: it has no [Rush]: it cannot attack the turn it is played, DON!! or not |
| Q17 | OP01-022 | engine/test/cards/OP01-022.test.ts | QA-OP01 Q17: two different Characters only, never -4000 on one |
| Q18 | OP01-024 | engine/test/cards/OP01-024.test.ts | QA-OP01 Q18: a <Slash> Character K.O.s it; QA-OP01 Q18: battle only: an effect K.O. still works |
| Q19 | OP01-026 | engine/test/cards/OP01-026.test.ts | QA-OP01 Q19: if the attacker is K.O.d by it, the battle ends without a Damage Step |
| Q20 | OP01-026 | engine/test/cards/OP01-026.test.ts | QA-OP01 Q20: another [Counter] can be activated after the attacker is K.O.d |
| Q21 | OP01-030 | engine/test/cards/OP01-030.test.ts | QA-OP01 Q21: any color: a non-red {Straw Hat Crew} Character can be taken |
| Q22 | OP01-030 | engine/test/cards/OP01-030.test.ts | QA-OP01 Q22: with nothing taken (up to 1) all 5 go to the bottom; a card past the fifth is not offered |
| Q23 | OP01-035 | engine/test/cards/OP01-035.test.ts | QA-OP01 Q23: the Character it rests cannot become the attack target (already declared) |
| Q24 | OP01-038 | engine/test/cards/OP01-038.test.ts | [On K.O.]: the opponent chooses 1 card from your hand (face-down: at random) and it is trashed |
| Q26 | OP01-040 | engine/test/cards/OP01-040.test.ts | QA-OP01 Q26: with another Leader it can be played and the [On Play] does nothing |
| Q27 | OP01-041 | engine/test/cards/OP01-041.test.ts | QA-OP01 Q27: can be activated the turn it is played (no Leader condition) |
| Q28 | OP01-041 | engine/test/cards/OP01-041.test.ts | QA-OP01 Q28: any color: a non-green {Land of Wano} card can be taken |
| Q29 | OP01-041 | engine/test/cards/OP01-041.test.ts | QA-OP01 Q29: with nothing taken all 5 go to the bottom; with none to take the choice is asked at max 0 |
| Q30 | OP01-042 | engine/test/cards/OP01-042.test.ts | QA-OP01 Q30: with another Leader the cost may be paid, for nothing |
| Q99 | OP01-044 | engine/test/cards/OP01-044.test.ts | QA-OP01 Q99: [Shachi & Penguin] is another name: it does not count as [Penguin] and cannot be played |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-01 | OP01-020 Hyogoro | "Up to 1 of your Leader or Character cards gains +2000 power" | Hyogoro may give it to himself (a Character of yours, already rested by the cost) | Not himself | engine/test/cards/OP01-020.test.ts |
| OP-01 | OP01-026 Red Hawk | "[Counter] ... gains +4000 power during this battle. Then, K.O. up to 1 ..." | The K.O. is a separate step: declining the +4000 still allows it | The "Then" needs the +4000 to have been given | engine/test/cards/OP01-026.test.ts |
| OP-01 | OP01-024 Luffy | "cannot be K.O.'d in battle by "Strike" attribute Characters" | A <Strike> Leader is not a Character and still K.O.s it (R8) | Leaders count | engine/test/cards/OP01-024.test.ts |
| OP-01 | OP01-029 Radical Beam!! | "Then, if you have 2 or less Life cards, that card gains an additional +2000 power." | Only the card chosen for the first +2000; Life read at resolution (R9) | none | engine/test/cards/OP01-029.test.ts |
| OP-01 | OP01-032 Ashura Doji | "If your opponent has 2 or more rested Characters" | Characters only: a rested opposing Leader does not count | The Leader counts | engine/test/cards/OP01-032.test.ts |
| OP-01 | OP01-042 Komurasaki | "(3): If your Leader is [Kouzuki Oden], set up up to 1 of your {Land of Wano} Characters with a cost of 3 or less" | The Leader is read after the (3) is paid; Komurasaki herself is a candidate | The Leader is checked before the cost is offered | engine/test/cards/OP01-042.test.ts |

Finished: Sat Dec 19 16:55:04 EST 2026
