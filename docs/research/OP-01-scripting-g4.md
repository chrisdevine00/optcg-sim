# OP-01 scripting, group 4 of 4: readings

Started: Sat Dec 19 17:34:31 EST 2026. Finished: Sat Dec 19 18:11:12 EST 2026.

Cards: OP01-074, 075, 077, 078, 079, 080, 082, 083, 084, 085, 086, 087, 088, 089, 090, 093, 094, 095, 096 (19 cards, all scripted, all `verified: true`). Text checked against Limitless's OP-01 text page (read by hand, 2026-12-19): it matched the data for the 12 cards that had no override (now added, with the printed keywords: [Blocker] on OP01-074, -075, -078, -079); the 7 existing overrides (OP01-080, -083 to -088) were read against the same page and kept. No [Trigger] differences were found on the other cards (only OP01-082, -086, -087 and -088 have one). No engine primitive was missing; no engine bug found.

Needed from the lead (engine code, not edited here): add `'OP01-075': [{ anyNumberInDeck: true }]` to `DECK_RULES` in `engine/src/defs.ts` (QA-OP01 Q60: the deck is still 50 cards). The script already carries `rules: [{ anyNumberInDeck: true }]`.

One line per reading, with the card text.

- **OP01-074 Bartholomew Kuma** "[Blocker] [On K.O.] Play up to 1 [Pacifista] with a cost of 4 or less from your hand." Exact name [Pacifista]; the pick is on public facts only, so it is asked at max 0 with none in hand.
- **OP01-075 Pacifista** "Under the rules of this game, you may have any number of this card in your deck. [Blocker]" Keyword and rules clause only, `abilities: []` (OP08-072).
- **OP01-077 Perona** "[On Play] Look at 5 cards from the top of your deck and place them at the top or bottom of the deck in any order." `topOrBottomAnyOrder`: all 5 to one end (Q61, R14); a short deck looks at what is there (Q62).
- **OP01-078 Boa Hancock** "[DON!! x1] [When Attacking]/[On Block] Draw 1 card if you have 5 or less cards in your hand." One ability on both timings gated by `donGiven: 1`. The "if" has no colon: an effect `if` read when the effect resolves (the hand is 5 or less at that moment).
- **OP01-079 Ms. All Sunday** "[On K.O.] If your Leader has the "Baroque Works" type, add up to 1 Event from your trash to your hand." Any Event (any color, not only {Baroque Works}); the trash is public, so with no Event nothing is asked.
- **OP01-080 Miss Doublefinger(Zala)** "[On K.O.] Draw 1 card." Mandatory (Q63).
- **OP01-082 Monet** "[Trigger] Play this card." `play` of `self` (OP02-104).
- **OP01-083 Mr.1(Daz.Bonez)** "[DON!! x1] [Your Turn] If your Leader has the "Baroque Works" type, this Character gains +1000 power for every 2 Events in your trash." A permanent: `donGiven: 1`, `yourTurn`, the Leader type; `mul [div [count Events in your trash, 2], 1000]` (EB01-027). An odd Event adds nothing; read live.
- **OP01-084 Mr.2.Bon.Kurei(Bentham)** "[DON!! x1] [When Attacking] Look at 5 cards from the top of your deck; reveal up to 1 "Baroque Works" type Event card and add it to your hand. Then, place the rest at the bottom of your deck in any order." As OP09-050 with a {Baroque Works} Event filter (Q64, Q65); asked at max 0 with none in the top 5.
- **OP01-085 Mr.3(Galdino)** "[On Play] If your Leader has the "Baroque Works" type, select up to 1 of your opponent's Characters with a cost of 4 or less. The selected Character cannot attack until the end of your opponent's next turn." `restrict` `cannotAttack` `untilEndOfOpponentsNextTurn` (OP07-063); played on the opponent's turn it ends that turn (Q66, tested through [Officer Agents]).
- **OP01-086 Overheat** "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then, return up to 1 active Character with a cost of 3 or less to the owner's hand. [Trigger] Return up to 1 Character with a cost of 4 or less to the owner's hand." Either side's Characters (Q67: your own too); "active" is read when the return resolves (the +4000 pick is independent, OP07-055's reading).
- **OP01-087 Officer Agents** "[Counter] Play up to 1 "Baroque Works" type card with a cost of 3 or less from your hand. [Trigger] Activate this card's [Counter] effect." "card" is a Character (the official text reads "type Character card", review R1); a played [Blocker] cannot block this battle (Q69). The type is on the played card, so any Leader works.
- **OP01-088 Desert Spada** "[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this battle. Then, look at 3 cards from the top of your deck and place them at the top or bottom of the deck in any order. [Trigger] Draw 2 cards and trash 1 card from your hand." Look is independent of the +2000; all 3 to one end (Q70); short deck allowed (Q71). Trigger: `draw 2` then `trashFromHand` exactly 1.
- **OP01-089 Crescent Cutlass** "[Counter] If your Leader has the "The Seven Warlords of the Sea" type, return up to 1 Character with a cost of 5 or less to the owner's hand." Either side (Q73); with another Leader type the Event is used and nothing happens (Q72).
- **OP01-090 Baroque Works** "[Main] Look at 5 cards from the top of your deck; reveal up to 1 "Baroque Works" type card other than [Baroque Works] and add it to your hand. Then, place the rest at the bottom of your deck in any order." Any category; `not name Baroque Works`.
- **OP01-093 Ulti** "[On Play] (1) (You may rest the specified number of DON!! cards in your cost area.): Add up to 1 DON!! card from your DON!! deck and rest it." Optional `restDon: 1` then `addDon` rested, up to 1. Playable when the (1) cannot be paid (Q76) and with an empty DON!! deck (Q75).
- **OP01-094 Kaido** "[On Play] DON!! −6 (...): If your Leader has the "Animal Kingdom Pirates" type, K.O. all Characters other than this Character." Cost `donMinus: 6`; the Leader check is after the colon so the DON!! is returned even with another Leader (Q77); K.O. of every other Character of both players, a second Kaido included (Q78); Leaders untouched.
- **OP01-095 Kyoshirou** "[On Play] Draw 1 card if you have 8 or more DON!! cards on your field." No colon: an effect `if` on `donOnField` (rested and given DON!! count, Q79, Q80), ST18-003's shape.
- **OP01-096 King** "[On Play] DON!! −2 (...): K.O. up to 1 of your opponent's Characters with a cost of 3 or less and up to 1 of your opponent's Characters with a cost of 2 or less." Two `ko` steps, the first bound, the second `not ref first` (OP05-093); one target is enough (Q81) (R16).
- **Quoted types** (OP01-079, -083 to -085, -087, -089, -090, -094): the `"X" type` wording is the exact type {X} (OP09-002's reading), so {Former Baroque Works} (OP02-063) is not a {Baroque Works} card; tests cover it in OP01-087 and OP01-090. EB01-027 and OP14-091 use `typeIncludes` for the same words; left as they are.
- **Names** OP01-083, -084, -085 now carry the full names. Test: OP14-091's "other than [Mr.2.Bon.Kurei(Bentham)]" now excludes OP01-084 (`engine/test/cards/OP01-084.test.ts`); OP16-040's test already counts OP01-085.

## Stand-ins

The whole of `engine/test` (property and golden suites excluded) was run with the scripts in place, including every file that names OP01-082 Monet and OP01-080 Miss Doublefinger (the stand-ins) and OP01-094 Kaido: 5080 files passed. The only two failures are expected and need the lead: `engine/test/rules/deck-format.test.ts` (the `DECK_RULES` entry for OP01-075) and `engine/test/qa-ledger.test.ts` (the `qa_op01.json` verdicts for Q60 to Q81, filled from the table below). No existing test needed a `withAbilities` strip or another stand-in.

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| Q60 | OP01-075 | engine/test/cards/OP01-075.test.ts | QA-OP01 Q60: the script carries the "any number in your deck" clause (deck stays 50 cards) and no ability |
| Q61 | OP01-077 | engine/test/cards/OP01-077.test.ts | QA-OP01 Q61: all 5 go to one end: there is no split offer (top or bottom only) |
| Q62 | OP01-077 | engine/test/cards/OP01-077.test.ts | QA-OP01 Q62: usable with 4 or fewer cards in the deck: looks at what is there |
| Q63 | OP01-080 | engine/test/cards/OP01-080.test.ts | QA-OP01 Q63: the draw is mandatory: no optional prompt is offered |
| Q64 | OP01-084 | engine/test/cards/OP01-084.test.ts | QA-OP01 Q64: any color of Event can be taken (here a Purple one) |
| Q65 | OP01-084 | engine/test/cards/OP01-084.test.ts | QA-OP01 Q65: with no {Baroque Works} Event all 5 go to the bottom in any order |
| Q66 | OP01-085 | engine/test/cards/OP01-085.test.ts | QA-OP01 Q66: played on the opponent's turn (here by [Officer Agents]) the restriction ends at the end of that turn |
| Q67 | OP01-086 | engine/test/cards/OP01-086.test.ts | QA-OP01 Q67: your own Character may be returned (the one that took the +4000 too) |
| Q68 | OP01-086 | engine/test/cards/OP01-086.test.ts | QA-OP01 Q68: returning the attacker ends the battle without a Damage Step |
| Q69 | OP01-087 | engine/test/cards/OP01-087.test.ts | QA-OP01 Q69: a played [Blocker] cannot block this battle (the Block Step is over) |
| Q70 | OP01-088 | engine/test/cards/OP01-088.test.ts | QA-OP01 Q70: all 3 go to one end (no 1 on top and 2 below): or all to the bottom |
| Q71 | OP01-088 | engine/test/cards/OP01-088.test.ts | QA-OP01 Q71: usable with 2 or fewer cards in the deck |
| Q72 | OP01-089 | engine/test/cards/OP01-089.test.ts | QA-OP01 Q72: with another Leader type the Event is used and nothing happens |
| Q73 | OP01-089 | engine/test/cards/OP01-089.test.ts | QA-OP01 Q73: your own Character may be returned |
| Q75 | OP01-093 | engine/test/cards/OP01-093.test.ts | QA-OP01 Q75: with an empty DON!! deck the cost may be paid and nothing is added |
| Q76 | OP01-093 | engine/test/cards/OP01-093.test.ts | QA-OP01 Q76: playable when the (1) cannot be paid (no active DON!! left): no prompt |
| Q77 | OP01-094 | engine/test/cards/OP01-094.test.ts | QA-OP01 Q77: with another Leader type the DON!! -6 may be paid and nothing is K.O.'d |
| Q78 | OP01-094 | engine/test/cards/OP01-094.test.ts | QA-OP01 Q78: "this Character" is this card alone: another Kaido of yours is K.O.'d |
| Q79 | OP01-095 | engine/test/cards/OP01-095.test.ts | QA-OP01 Q79/Q80: all DON!! on the field count, rested ones and ones given to Characters too |
| Q80 | OP01-095 | engine/test/cards/OP01-095.test.ts | QA-OP01 Q79/Q80: all DON!! on the field count, rested ones and ones given to Characters too |
| Q81 | OP01-096 | engine/test/cards/OP01-096.test.ts | QA-OP01 Q81: one target is enough (only one Character qualifies) |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-01 | OP01-079, -083, -084, -085, -087, -089, -090, -094 | `"Baroque Works" type`, `"The Seven Warlords of the Sea" type`, `"Animal Kingdom Pirates" type` | The quoted type is the exact type, because the official list prints these cards with braces, {Baroque Works} (CR 2-4-3, the exact type; CR 2-4-3-1 would make a quoted type "contain" the text), and cards/data keeps the old print's quotes (review R8): {Former Baroque Works} does not qualify | The quoted text is "type includes" (as EB01-027 and OP14-091 are scripted) | engine/test/cards/OP01-090.test.ts |
| OP-01 | OP01-086 Overheat | "gains +4000 power during this battle. Then, return up to 1 active Character with a cost of 3 or less" | The return is independent of the +4000 pick and is read at resolution; the boosted Character may be returned | The return needs the +4000 to have been given | engine/test/cards/OP01-086.test.ts |
| OP-01 | OP01-087 Officer Agents | "Play up to 1 "Baroque Works" type card with a cost of 3 or less from your hand" | WITHDRAWN (review R1): the official text reads "type Character card"; the override now carries it and only a Character is offered | none | engine/test/cards/OP01-087.test.ts |
| OP-01 | OP01-078 Boa Hancock | "Draw 1 card if you have 5 or less cards in your hand" | Trailing "if" without a colon is an effect `if`, read at resolution | An ability condition | engine/test/cards/OP01-078.test.ts |
| OP-01 | OP01-095 Kyoshirou | "Draw 1 card if you have 8 or more DON!! cards on your field" | Effect `if`, read at resolution, after Kyoshirou's cost is paid (rested DON!! still count) | none | engine/test/cards/OP01-095.test.ts |
| OP-01 | OP01-096 King | "K.O. up to 1 ... cost of 3 or less and up to 1 ... cost of 2 or less" | Two different Characters, chosen one after the other (R16) | Chosen together | engine/test/cards/OP01-096.test.ts |
| OP-01 | OP01-085 Mr.3(Galdino) | "select up to 1 of your opponent's Characters ... cannot attack until the end of your opponent's next turn" | "select" is a plain pick; the Leader check is an effect `if` | none | engine/test/cards/OP01-085.test.ts |

Finished: Sat Dec 19 18:11:12 EST 2026
