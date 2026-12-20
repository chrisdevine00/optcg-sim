# ST-01 to ST-09 scripting, group 7 of 7: block 1 promos P-017 to P-039

Started: Sat Dec 19 20:46:13 EST 2026. Finished: Sat Dec 19 21:05:59 EST 2026.

Cards (20): P-017, P-018, P-019, P-020, P-024, P-025, P-026, P-027, P-028, P-029, P-030, P-031, P-032, P-033, P-034, P-035, P-036, P-037, P-038, P-039.

Scripted (18): every card except the two keyword-only ones. Keyword-only (override `verified: true` with `keywords`, no script): P-018 ([Blocker]) and P-028 ([Double Attack]); each has a small test of the printed keyword. Overrides: 19 new or updated (`verified: true`; text, stats, [Trigger] and keywords read against the cached official promotion list, series 569901, and the cards' Limitless pages; P-020 and P-031 appear on that list as well). P-030 keeps its audit override (the cost 3 patch). P-018 keeps its `types` field and gains the keyword. P-038 is on no cached official list: its override rests on Limitless alone, lists `keywords: []` and leaves the types as the data has them (open, see the reading row). `npm run cards:update` (no refresh) was run; the only data change is the `verified` flag and the three printed keywords.

## Readings

- **P-017 Trafalgar Law** "[On Play] Give up to 1 of your opponent's Characters -2000 power during this turn." The same text as OP01-006: `power` -2000 `thisTurn`, up to 1 opposing Character.
- **P-019 Bepo** "[DON!! x1] [When Attacking] K.O. up to 1 ... power 3000 or less." OP01-017's shape: `donGiven 1`, `ko` with `power <= 3000` (current power).
- **P-020 Helmeppo** "[On Play] Up to 1 of your Leader or Character cards gains +1000 power during this turn." Targets `['leader', 'characters']` owner you, himself included.
- **P-024 I'm Gonna Be King of the Pirates!!** "[Main] Your Leader gains +1000 power for each of your Characters during this turn. [Trigger] Up to 1 of your Leader or Character cards gains +1000 power during this turn." `power` on your Leader with `mul [count your Characters, 1000]`, counted when the effect resolves and then fixed for the turn; the [Trigger] as P-020.
- **P-025 Smoker** "[DON!! x1] This Character cannot be K.O.'d in battle by Characters without the <Special> attribute." P-054's `cannotBeKOd` (cause `battle`) with `by` a Character that is not <Special> (printed or granted); a Leader of any attribute still K.O.s it (audit R8). Needs a DON!! given.
- **P-026 Morgan** "[When Attacking] Give up to 1 of your opponent's Characters -3 cost during this turn." OP02-105's shape without the DON!! condition.
- **P-027 General Franky** "Also treat this card's name as [Franky] according to the rules. [Opponent's Turn] All of your Characters with 3000 base power or less gain +1000 power." `rules.alsoNamed ['Franky']` and a permanent on your Characters with `basePower <= 3000`, on the opponent's turn only. Q14: the printed power; Q15: two copies stack.
- **P-029 Bartolomeo** "[End of Your Turn] You may rest this Character: Set up to 1 of your {FILM} type Characters other than [Bartolomeo] as active." ST11-002's shape with a `restSelf` cost; `type FILM` exact and `not name Bartolomeo` (this card and P-018 are excluded). The type is quoted in the official list as {FILM} and in the data as [FILM] (cosmetic).
- **P-030 Jinbe** "[On K.O.] Place up to 1 Character with a cost of 3 or less at the bottom of the owner's deck." OP05-048's `move` to the deck bottom, owner any; the cost is 3 after the audit's patch. Q16: your own Characters too.
- **P-031 Uta** "[On Play] Add up to 1 DON!! card from your DON!! deck and rest it." ST05-002 / OP08-068's `addDon` 1 rested, up to.
- **P-032 Sengoku** "[DON!! x1][Your Turn] Give all of your opponent's Characters -2 cost." OP07-081's permanent with -2. Q17: field only; Q18: the reduction is a permanent, so the cost comes back when it ends.
- **P-033 Monkey.D.Luffy** "[Activate: Main] You may place this Character at the bottom of the owner's deck: Draw 1 card." OP06-016's cost (a `move` of itself to the deck bottom) with `draw 1`; no [Once Per Turn] and no rest. Q19: with 1 card in the deck it ends with 2 and draws 1.
- **P-034 Sanji** "[DON!! x1][Your Turn] If you have 2 or less Life cards, this Character gains +2000 power." EB01-058's permanent.
- **P-035 Monkey.D.Luffy** "[DON!! x1] [When Attacking] You may trash 1 card from your hand: K.O. up to 1 ... cost of 0." OP02-098's form: a hand trash of exactly 1 as the cost, `ko` with `cost eq 0` (current cost, so a reduced Character counts).
- **P-036 Monkey.D.Luffy** "[When Attacking] You may add 1 card from the top or bottom of your Life cards to your hand: This Character and up to 1 of your Leader gain +1000 power during this turn." Cost `lifeToHand topOrBottom 1`; two `power` actions: this Character (not optional, Q21) and up to 1 of your Leader (Q20: both). No [Once Per Turn].
- **P-037 Monkey.D.Luffy** "[When Attacking] If you have 2 or more rested Characters, this Character gains +1000 power during this turn." OP07-034's colon-less `if` with `count` of your rested Characters; the attacker is rested by attacking and counts.
- **P-038 Trafalgar Law** "[On Play] You may rest your 1 Leader: K.O. up to 1 of your opponent's Characters with a cost of 1 or less." Cost `rest` your Leader (as OP04-091), then `ko` with `cost <= 1`; needs an active Leader (audit R12). The types stay {Heart Pirates}, {Dressrosa} as the data has them; Limitless prints {Heart Pirates} only and no official page was found (see the reading row).
- **P-039 Bellamy** "[Banish] ... [DON!! x2] If you have 0 Life cards, this Character gains +2000 power." `keywords ['Banish']` and a permanent with `donGiven 2` and `life you = 0`, on either turn (no [Your Turn]).
- **P-018 Bartolomeo / P-028 Portgas.D.Ace**: keyword-only, no script.

## Q&A coverage

The question text is in `qa_promotion-cards.txt`; the ledger numbers (`docs/research/qa-audit/qa_promotion-cards.json`) are used. The card labels in the printed file sit one row off the questions; the ledger's card is used.

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| QA-PROMO Q14 | P-027 | engine/test/cards/P-027.test.ts | Q14: "base power" is the printed power: a Character raised above 3000 still gains it, one raised from 4000 does not |
| QA-PROMO Q15 | P-027 | engine/test/cards/P-027.test.ts | Q15: two of this card stack: +2000 |
| QA-PROMO Q16 | P-030 | engine/test/cards/P-030.test.ts | Q16: your own Character may be placed at the bottom of your deck |
| QA-PROMO Q17 | P-032 | engine/test/cards/P-032.test.ts | Q17: only Characters on the field: a Character in the opponent hand is not lowered |
| QA-PROMO Q18 | P-032 | engine/test/cards/P-032.test.ts | Q18: with a further -2 (to 0), when Sengoku leaves the field the cost comes back to 1 |
| QA-PROMO Q19 | P-033 | engine/test/cards/P-033.test.ts | Q19: with 1 card in the deck the deck never reaches 0: you draw it and do not lose |
| QA-PROMO Q20 | P-036 | engine/test/cards/P-036.test.ts | Q20: [When Attacking] add 1 Life card from the top: this Character and up to 1 of your Leader both gain +1000 power |
| QA-PROMO Q21 | P-036 | engine/test/cards/P-036.test.ts | Q21: the cost cannot be paid without giving this Character +1000: the self bonus is not optional ("up to 1" only covers the Leader) |

## Stand-ins

No test outside the group's own files names a card of this group except `engine/test/independent/rulings/RL-26.test.ts` (P-033, a `todo` line), which passes. None of the 18 scripted cards is a stand-in anywhere. The new `engine/test/cards/helpers-st0109g7.ts` re-exports helpers of the group 2 tests (both Leaders are ST03-001 with its text stripped).

## Engine and data notes

- `cards/test/measure.test.ts` (coverage report up to date) fails until the lead runs `npm run cards:measure` after merging, as the brief says.
- Q19 (P-033) and the Q&A numbering: the printed Q&A file offsets the card labels by one row; the ledger numbers were followed.

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| P | P-025 | "cannot be K.O.'d in battle by Characters without the <Special> attribute" | Only Characters are named: a Leader of any attribute still K.O.s it; a granted <Special> counts (audit R8) | Any card without <Special> (a Leader included) | engine/test/cards/P-025.test.ts |
| P | P-038 | "You may rest your 1 Leader:" | A cost payable only with an active Leader; with a rested Leader nothing is asked (audit R12) | None | engine/test/cards/P-038.test.ts |
| P | P-038 | Types {Heart Pirates} {Dressrosa} | The data's types are left unchanged (Limitless prints {Heart Pirates} only, no official page found); no card filters on {Dressrosa} | Types {Heart Pirates} only | engine/test/cards/P-038.test.ts |
| P | P-037 | "If you have 2 or more rested Characters" | The attacking Character, rested by attacking, counts toward the 2; read when [When Attacking] resolves (OP07-034's form) | The attacker does not count | engine/test/cards/P-037.test.ts |
| P | P-024 | "+1000 power for each of your Characters" | Counted once when the [Main] resolves and fixed for the turn; the Event is not a Character | Recounted live during the turn | engine/test/cards/P-024.test.ts |
| P | P-039 | "[DON!! x2] If you have 0 Life cards, this Character gains +2000 power" | No turn restriction: both turns | Your turn only | engine/test/cards/P-039.test.ts |
