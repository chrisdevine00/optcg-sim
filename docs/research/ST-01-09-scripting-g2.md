# ST-01 to ST-09 scripting, group 2 of 9: readings

Start: Sat Dec 19 18:40:23 EST 2026. End: Sat Dec 19 19:32:48 EST 2026 (about 45 minutes under heavy machine load; the three whole suites took most of it).

Cards (20): ST03-001, ST04-001, ST02-014, ST02-015, ST02-016, ST02-017, ST03-003, ST03-004, ST03-005, ST03-007, ST03-008, ST03-009, ST03-010, ST03-013, ST03-014, ST03-015, ST03-016, ST03-017, ST04-002, ST04-003. 19 scripted; ST03-008 is keyword-only (a `verified: true` override with [Blocker], no script, as the audit says). All 20 have `verified: true` overrides (18 new ones read against the official list, series 569002/569003/569004, on 2026-12-18; ST02-017 and ST03-004 already had theirs). The Blocker cards ST03-003 and ST03-013 carry `keywords: ['Blocker']` in the script (the registry test needs it). No engine bug found, no engine primitive missing.

- **ST03-001 Crocodile (Leader)** "[Activate: Main] [Once Per Turn] DON!! -4: Return up to 1 Character with a cost of 5 or less to the owner's hand." Character of either player (Q40: your own too); the DON!! -4 is the optional cost, paid on activation and Once Per Turn is spent even if nothing is chosen ("up to 1"). Shape of OP10-046 with the cost of EB02-010.
- **ST04-001 Kaido (Leader)** "[Activate: Main] [Once Per Turn] DON!! -7: Trash up to 1 of your opponent's Life cards." The top Life card, face down, trashed rather than damaged (no [Trigger]), as ST20-005; with no Life nothing happens (Q55). See the readings table (R3).
- **ST02-014 X.Drake** "[DON!! x1] [Your Turn] If this Character is rested, your {Supernovas} or {Navy} type Leaders and Characters gain +1000 power." A permanent with `donGiven: 1`, `yourTurn` and `self: rested`; one `any` filter over two types so a Character with both gains +1000 once (Q33); X.Drake himself is both. The given DON!! adds its own +1000.
- **ST02-015 Scalpel** "[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this battle. Then, set up to 1 of your DON!! cards as active." "[Trigger] Set up to 2 of your DON!! cards as active." Count prompts (`setActive` of `donCostArea`, up to N): 0 allowed (Q34), fewer rested DON!! than N allowed (Q35). The set-active does not depend on the +2000 ("Then").
- **ST02-016 Repel** same with +4000 and up to 1 DON!! (Q36).
- **ST02-017 Straw Sword** "[Main] Rest up to 1 of your opponent's Characters." "[Trigger] Play up to 1 {Supernovas} type card with a cost of 2 or less from your hand." An already rested Character may be chosen, nothing happens (Q37); the play is Character or Stage only (Q38, an Event is not a candidate); the [On Play] of the played card activates (Q39). The "{Supernovas} type card" is the exact type.
- **ST03-003 Crocodile** "[Blocker] [DON!! x1] [On Block] Place up to 1 Character with a cost of 2 or less at the bottom of the owner's deck." `onBlock` with `donGiven: 1`; either player's Character (Q42); the blocked attacker leaving ends the battle (Q41).
- **ST03-004 Gecko Moria** "[On Play] Add up to 1 {The Seven Warlords of the Sea} or {Thriller Bark Pirates} type Character with a cost of 4 or less other than [Gecko Moria] from your trash to your hand." Exact types (`any`), cost 4 inclusive, `not name` excludes every card named [Gecko Moria] (Q43, the OP02-054 one too).
- **ST03-005 Dracule Mihawk** "[DON!! x1] [When Attacking] Draw 2 cards and trash 2 cards from your hand." Draw 2 then exactly 2 trashed (the drawn ones may be chosen), mandatory; a deck reduced to 0 loses (Q44). As EB05-042.
- **ST03-007 Sentomaru** "[DON!! x1] [Activate: Main] [Once Per Turn] (2): Play up to 1 [Pacifista] with a cost of 4 or less from your deck, then shuffle your deck." `restDon: 2`; the pick is on public facts (the name) so it is asked at max 0 with no [Pacifista]; the deck is shuffled either way (Q45). As OP01-069.
- **ST03-008 Trafalgar Law** [Blocker] only: override with `keywords: ['Blocker']`, no script.
- **ST03-009 Donquixote Doflamingo** "[On Play] Return up to 1 Character with a cost of 7 or less to the owner's hand." Either player's, himself included (Q46, cost 7).
- **ST03-010 Bartholomew Kuma** "[On Play] Look at 3 cards from the top of your deck and return them to the top or bottom of the deck in any order." `lookAtTop` with `take: []` and `rest: 'topOrBottomAnyOrder'` (as ST12-014): all three to one end (Q47), fewer than 3 cards in the deck is fine (Q48). "[Trigger] Play this card."
- **ST03-013 Boa Hancock** "[Trigger] Play this card." [Blocker] is the keyword (as OP07-008).
- **ST03-014 Marshall.D.Teach** "[On Play] Return up to 1 Character with a cost of 3 or less to the owner's hand." Either player's (Q49: your own too). Teach himself is cost 4, never a candidate. As P-043.
- **ST03-015 Sables** "[Main] Return up to 1 Character with a cost of 7 or less to the owner's hand." "[Trigger] Activate this card's [Main] effect." Your own too (Q50). As OP02-067.
- **ST03-016 Thrust Pad Cannon** "[Counter] Return up to 1 Character with a cost of 3 or less to the owner's hand." "[Trigger] Activate this card's [Counter] effect." Attacker or attacked returned ends the battle (Q51), your own (Q52), and its Counter can still be used (Q53).
- **ST03-017 Love-Love Mellow** "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then, draw 1 card if you have 3 or less cards in your hand." The check is on the hand when the draw resolves, the Event already in the trash (Q54). See the readings table.
- **ST04-002 Ulti** "[On Play] DON!! -1: Play up to 1 [Page One] card with a cost of 4 or less from your hand." The DON!! -1 is the optional cost; the pick is on the name and cost (public) so it is asked at max 0 (Q56).
- **ST04-003 Kaido** "[On Play] DON!! -5: K.O. up to 1 of your opponent's Characters with a cost of 6 or less. This Character gains [Rush] during this turn." Opposing Characters only; Rush is gained even with nothing K.O.'d (Q57). See the readings table.

Hidden-gate: no prompt of this group is gated on a hidden-zone fact (ST03-007's deck pick and ST04-002's hand pick are on name and cost, asked at max 0).

Stand-ins: ST03-001 and ST04-001 are default Leaders of the suite. See the section below for the whole-suite results.

## Q&A coverage

| Q | Card | Test file | Test name |
|---|------|-----------|-----------|
| Q33 | ST02-014 | engine/test/cards/ST02-014.test.ts | Q33: a Character with both types gains +1000 once, not +2000 |
| Q34 | ST02-015 | engine/test/cards/ST02-015.test.ts | Q34: may set no DON!! active ("up to 1") |
| Q35 | ST02-015 | engine/test/cards/ST02-015.test.ts | Q35: the [Trigger] works with fewer than 2 rested DON!! (sets only the 1 there is) |
| Q36 | ST02-016 | engine/test/cards/ST02-016.test.ts | Q36: may set no DON!! active |
| Q37 | ST02-017 | engine/test/cards/ST02-017.test.ts | Q37: an already rested Character may be chosen, nothing happens |
| Q38 | ST02-017 | engine/test/cards/ST02-017.test.ts | [Trigger]: plays a {Supernovas} Character with a cost of 2 or less from your hand (Q38: no Event) |
| Q39 | ST02-017 | engine/test/cards/ST02-017.test.ts | Q39: the played card's [On Play] activates |
| Q40 | ST03-001 | engine/test/cards/ST03-001.test.ts | Q40: may return your own Character |
| Q41 | ST03-003 | engine/test/cards/ST03-003.test.ts | Q41: the attacker placed in the deck ends the battle with nothing happening |
| Q42 | ST03-003 | engine/test/cards/ST03-003.test.ts | Q42: may place your own Character; "up to 1" may be left empty |
| Q43 | ST03-004 | engine/test/cards/ST03-004.test.ts | Q43: no card named [Gecko Moria] at all may be added |
| Q44 | ST03-005 | engine/test/cards/ST03-005.test.ts | Q44: mandatory; a deck reduced to 0 by the draw loses the game |
| Q45 | ST03-007 | engine/test/cards/ST03-007.test.ts | Q45: with no [Pacifista] in the deck the cost is paid and the deck is still shuffled |
| Q46 | ST03-009 | engine/test/cards/ST03-009.test.ts | Q46: may return your own Character, or Doflamingo himself |
| Q47 | ST03-010 | engine/test/cards/ST03-010.test.ts | Q47: all 3 go to one end (top or bottom), the 4th card stays where it was |
| Q48 | ST03-010 | engine/test/cards/ST03-010.test.ts | Q48: works with 2 cards in the deck (looks at what is there) |
| Q49 | ST03-014 | engine/test/cards/ST03-014.test.ts | Q49: may return your own Character (Teach himself has cost 4, so not himself) |
| Q50 | ST03-015 | engine/test/cards/ST03-015.test.ts | Q50: may return one of your own Characters |
| Q51 | ST03-016 | engine/test/cards/ST03-016.test.ts | Q51: returning the attacker ends the battle with nothing happening |
| Q52 | ST03-016 | engine/test/cards/ST03-016.test.ts | Q52: may return your own Character |
| Q53 | ST03-016 | engine/test/cards/ST03-016.test.ts | Q53: a Character returned to your hand can be used for its [Counter] in the same battle |
| Q54 | ST03-017 | engine/test/cards/ST03-017.test.ts | Q54: with 4 cards in hand including this one, it still draws (the Event is in the trash) |
| Q55 | ST04-001 | engine/test/cards/ST04-001.test.ts | with no Life cards nothing happens (Q55): the cost is still paid |
| Q56 | ST04-002 | engine/test/cards/ST04-002.test.ts | Q56: can be played with no [Page One] in hand (nothing is played) |
| Q57 | ST04-003 | engine/test/cards/ST04-003.test.ts | Q57: gains [Rush] even when no Character is K.O.'d |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
|-----|------|-------------------|---------------|-------------|-----------|
| ST-04 | ST04-001 | "Trash up to 1 of your opponent's Life cards." | The top Life card, face down, trashed (not damage, no [Trigger]), as ST20-005 and ST13-009 (audit R3) | The player picks any Life card (same information, all face down) | engine/test/cards/ST04-001.test.ts |
| ST-04 | ST04-003 | "[On Play] DON!! -5: K.O. up to 1 ... This Character gains [Rush] during this turn." | The Rush sentence is part of the effect after the cost colon: paying DON!! -5 is needed for both, Rush is gained even with no K.O. (Q57) | Rush is independent of the optional cost (granted even when DON!! -5 is declined) | engine/test/cards/ST04-003.test.ts |
| ST-03 | ST03-017 | "Then, draw 1 card if you have 3 or less cards in your hand." | An effect `if` on the hand count at resolution, independent of whether the +4000 was given (no "if you do"), as OP12-057's "Then" | The draw needs the +4000 to have been given | engine/test/cards/ST03-017.test.ts |

## Stand-ins: whole-suite results

Whole `engine/test`, `ai/test` and `app/test` after scripting ST03-001 and ST04-001: two engine test files broke, both because the default Leader ST03-001 now offers an [Activate: Main] where the test asserts that no `activate` action exists. Fixed by stripping the Leader's abilities in that one test (`withAbilities(g.state, 'ST03-001', [])`), the check unchanged: `engine/test/cards/OP07-047.test.ts` ("not offered from the hand") and `engine/test/independent/cards/ST12-012.test.ts` ("is not offered for a copy in the hand"). ST04-001 broke no file. `ai/test` passes. Not mine: `engine/test/qa-ledger.test.ts` (the lead fills the ledger from the Q&A coverage table above) and `app/test/filters.test.ts` ("Automated only" expects some OP-01 or OP-17 card to be unautomated; it fails on the batch's OP-01 completion, not on this group).
