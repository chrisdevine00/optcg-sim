# ST-01 to ST-09 scripting, group 3 of 6: ST-04 and ST-05

Started: Sat Dec 19 18:40:22 EST 2026. Finished: see the last line of this file.

Cards (20): ST05-001, ST04-004, ST04-005, ST04-006, ST04-008, ST04-010, ST04-011, ST04-014, ST04-015, ST04-016, ST04-017, ST05-002, ST05-003, ST05-004, ST05-005, ST05-006, ST05-008, ST05-009, ST05-011, ST05-014. ST05-010 (the gap card) is not in this group.

Scripted (18): every card above except the two keyword-only [Blocker] cards ST04-011 and ST05-003 (verified override with `keywords: ['Blocker']`, no script; ST04-011 has a test for the Q&A ruling on [Blocker] negation). ST05-004 and ST04-005 are scripted with `keywords: ['Blocker']`. Overrides: 19 new (`verified: true`, source the official card list: series 569004 read by hand on 2026-12-19 for ST-04, the cached 569005 list for ST-05; text, type, cost and [Trigger] of every card match the data); ST04-010's existing override (types fix) is kept.

- **ST05-001 Shanks (Leader)** "[Activate: Main] [Once Per Turn] DON!! -3: All of your "FILM" type Characters gain +2000 power during this turn." No pick: every {FILM} Character on the field when it resolves (exact type), not the Leader (QA-ST05 Q1), not Characters played later this turn.
- **ST04-004 King** "[On Play] DON!! -1: K.O. up to 1 of your opponent's Characters with a cost of 4 or less." As OP02-076; opposing Characters only (M6b-Q48 concerns the Leader-or-Character wording, which this is not).
- **ST04-005 Queen** "[Blocker] [On Play] DON!! -1: Draw 2 cards and trash 1 card from your hand." One cost, then draw 2, then a hand trash of exactly 1 (drawn cards included), as OP03-060.
- **ST04-006 Sasaki** "[On Play] DON!! -1: Draw 1 card."
- **ST04-008 Jack** "[On Play] You may trash 1 card from your hand: Add up to 1 DON!! card from your DON!! deck and set it as active." Hand trash is the cost (unpayable with no other card in hand, Q58); with an empty DON!! deck the cost is still paid and nothing is added; as OP10-076.
- **ST04-010 Who's.Who** "[On Play] DON!! -1: K.O. up to 1 ... cost of 3 or less. [Trigger] Play this card." Played by [Trigger] with no DON!! to return, it stays on the field and the [On Play] is not offered. Types override kept ({Animal Kingdom Pirates} only).
- **ST04-014 Lead Performer "Disaster"** "[Main] Draw 1 card, then add up to 1 DON!! card from your DON!! deck and set it as active. [Trigger] Activate this card's [Main] effect." The draw is mandatory and the DON!! part cannot be done alone (Q61); usable with an empty DON!! deck (Q62). Trigger: `activate` of its own `main` ability, as EB01-020.
- **ST04-015 Brachio Bomber** "[Main] K.O. up to 1 ... cost of 6 or less, then add up to 1 DON!! ... as active. [Trigger] Add up to 1 DON!!..." "Then" is sequential (OP10-079): the DON!! is added when nothing was K.O.'d. Opponent Characters only.
- **ST04-016 Blast Breath** "[Counter] DON!! -1: Up to 1 of your Leader or Character cards gains +4000 power during this battle." The Event's DON!! -1 is an optional cost (CR 8-3-1-4, the Event rule in EB04-040's test): declining it spends the Event and does nothing (Q64 content).
- **ST04-017 Onigashima Island** "[Activate: Main] You may rest this Stage: If your Leader has the {Animal Kingdom Pirates} type, add up to 1 DON!! card ... and rest it." The If is after the cost colon: an effect condition (DECISIONS 2026-11-24, as OP03-075): the Stage is rested even with another Leader and nothing is added. Added rested.
- **ST05-002 Ain** "[On Play] Add up to 1 DON!! card from your DON!! deck and rest it." As OP08-068's step.
- **ST05-004 Uta** "[Blocker] [On Block] DON!! -1: Rest up to 1 of your opponent's Characters with a cost of 5 or less." `onBlock`; opposing Characters only.
- **ST05-005 Carina** "[Activate: Main] [Once Per Turn] You may rest this Character and trash 1 "FILM" type card from your hand: If your opponent has more DON!! cards on their field than you, add 2 DON!! cards from your DON!! deck and rest them." Costs `restSelf` + a hand trash of exactly 1 of exact type {FILM} (not offered with none in hand); the If is an effect condition (after the colon): the cost is paid and Once Per Turn spent when the opponent does not have more. DON!! counts are all DON!! on each field (`donOnField`). Not "up to": as many as the deck holds, up to 2 (Q2, audit R10).
- **ST05-006 Gild Tesoro** "[When Attacking] DON!! -2: Draw 2 cards."
- **ST05-008 Shiki** "If you have 8 or more DON!! cards on your field, this Character cannot be K.O.'d in battle." Permanent, `donOnField` counts the cost area and DON!! given to Leader, Characters and Stage (Q3).
- **ST05-009 Scarlet** "[Trigger] Play this card." As OP01-009; no other ability.
- **ST05-011 Douglas Bullet** "[Activate: Main] [Once Per Turn] DON!! -4: Rest up to 2 of your opponent's Characters with a cost of 6 or less. Then, this Character gains [Double Attack] during this turn." The grant is not conditional on a rest (Q5: works with no target); lasts this turn.
- **ST05-014 Buena Festa** "[On Play] Look at 5 cards ...; reveal up to 1 "FILM" type card other than [Buena Festa] and add it to your hand. Then, place the rest at the bottom of your deck in any order." Exact type {FILM}, name excluded, as OP03-062.

Stand-ins: ST05-001 is the {FILM} Leader of many tests. The 82 test and helper files naming a card of this group were run (34 test files, 277 tests, all pass, no `withAbilities` edits needed); see the report for the full engine suite.

## Q&A coverage

The question text in `qa_st-01-st-04.txt` is displaced by about one row against the card names (the PDF text layout), so the ledger's card per number is not always the card the question is about; each row gives the ledger number and card, and the test that covers the ruling by its content.

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| QA-ST05 Q1 | ST05-001 | engine/test/cards/ST05-001.test.ts | Q1: the Leader gets no +2000 and a non-{FILM} Character gets none |
| QA-ST05 Q2 | ST05-005 | engine/test/cards/ST05-005.test.ts | QA Q2: with 1 card in the DON!! deck it adds that 1 |
| QA-ST05 Q3 | ST05-008 | engine/test/cards/ST05-008.test.ts | Q3: DON!! given to Characters count toward the 8 |
| QA-ST05 Q5 | ST05-011 | engine/test/cards/ST05-011.test.ts | Q5: with no opposing Character it still gains [Double Attack] |
| QA-ST01-04 Q58 | ST04-008 | engine/test/cards/ST04-008.test.ts | Q58: with no other card in hand the [On Play] cannot be activated |
| QA-ST01-04 Q59 | ST04-008 | engine/test/cards/ST04-010.test.ts; ST04-008.test.ts | Q60: played by [Trigger] with no DON!! to return... ; Q59: with an empty DON!! deck the cost is still paid |
| QA-ST01-04 Q60 | ST04-010 | engine/test/cards/ST04-014.test.ts | Q61: the draw is mandatory, the DON!! part cannot be done alone |
| QA-ST01-04 Q61 | ST04-014 | engine/test/cards/ST04-014.test.ts | Q62: with an empty DON!! deck the Event can still be used and still draws |
| QA-ST01-04 Q62 | ST04-014 | engine/test/cards/ST04-017.test.ts; ST04-015.test.ts | Q65: with an empty DON!! deck it can still be activated; with an empty DON!! deck the K.O. still happens and nothing is added |
| QA-ST01-04 Q63 | ST04-015 | engine/test/cards/ST04-016.test.ts | Q64: activated without paying the DON!! -1 nothing happens (the Event is spent) |
| QA-ST01-04 Q64 | ST04-016 | engine/test/cards/ST04-017.test.ts | Q66: with another Leader the Stage is rested and nothing is added |
| QA-ST01-04 Q65 | ST04-017 | engine/test/cards/ST04-017.test.ts | Q65: with an empty DON!! deck it can still be activated, nothing is added |
| QA-ST01-04 Q66 | ST04-017 | engine/test/cards/ST04-011.test.ts | Q66: a printed [Blocker] whose effect is negated is not treated as having [Blocker] |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| ST-05 | ST05-005 Carina | "add 2 DON!! cards from your DON!! deck and rest them" | not "up to": as many as the DON!! deck holds, up to 2 (Q2 allows 1) | none | engine/test/cards/ST05-005.test.ts |
| ST-04 | ST04-017 Onigashima Island | "You may rest this Stage: If your Leader has the {Animal Kingdom Pirates} type, add ..." | the If is after the colon: an effect condition, the Stage is rested either way | the If gates activation | engine/test/cards/ST04-017.test.ts |
| ST-05 | ST05-001 Shanks | "All of your "FILM" type Characters gain +2000 power during this turn" | the Characters on the field when it resolves; later-played ones do not get it | a continuous grant for the turn | engine/test/cards/ST05-001.test.ts |
| ST-04 | ST04-016 Blast Breath | "[Counter] DON!! -1 (You may return...)" | the DON!! -1 is an optional cost; declining spends the Event and does nothing (Q64 content) | the cost is mandatory | engine/test/cards/ST04-016.test.ts |

Engine bugs suspected: none. Data note: the official ST-04 list shows errata links on ST04-004, 008, 014, 015, 016, 017; the data text matches the page text as read.
