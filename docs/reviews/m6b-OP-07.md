# M6b review: OP-07 "500 Years in the Future" (108 scripts) and engine wave G1 to G4

**Reviewer:** independent adversarial review (subagent), runbook `docs/runbooks/new-set.md` step f. Brief: find what is wrong; no stake in the scripts.
**Build reviewed:** `cards/OP-07` at `5509f891` (everything in `git log main..cards/OP-07`): 108 scripts in `cards/effects/OP-07/`, the OP-07 engine wave G1 to G4 (`docs/research/m6b-wave-op07.md`, `engine/test/cards/op07-wave/`), author tests `engine/test/cards/OP07-*`, independent tests and `DISAGREEMENTS-OP-07-g1..g5.md`, the Q&A ledger `docs/research/qa-audit/qa_op07.json`, the readings (`docs/research/OP-07-scripting-g*.md`, OPEN-QUESTIONS "Readings taken"), and the Play route cap (DECISIONS 2026-12-18). No script or engine file was changed.

**Rule:** severity 4 = crash, hidden-information leak or wrong game result; 3 = a card does something different from its text or ruling (blocks the merge); 2 = minor, edge or test gap; 1 = nit.

**Verdict: FAIL.** One severity 3 (R1: OP07-041 Gloriosa's "other than [Gloriosa (Grandma Nyon)]" also shuts out OP17-046 and EB05-052, which are named [Gloriosa]). Two severity 2 (R2: `npm run lint` fails on the batch; R3: the app never shows what Morgans revealed), three severity 1. The engine wave holds up: no crash, leak, skeleton or projection failure with OP-07 decks on both seats, no invariant or replay failure in 680 random OP-07 games, and no other card's behavior changed. The other 107 scripts match their text and all 33 official Q&A rows.

## Method

1. Dumped all 108 scripts beside `cards/data/sets/OP-07.json` and compared each clause (targets and owners, "up to" vs exact, cost and power boundaries, `type` vs `typeIncludes`, durations, Once Per Turn, `[Your Turn]`, colon-less "If" vs "If" after a colon, costs vs effects, optionality, [Trigger]s, replacements), reading in full every script whose text has "then", "if", "up to", a cost, a duration or a choice. Read the official OP-07 Q&A (`.cache/qa-audit/qa_op07.txt`, 33 rows) against each script and the ledger (all 33 rows `tested`; `engine/test/qa-ledger.test.ts` passes).
2. Read the wave diff (`engine/src/{derive,flow,project}.ts`, `effects/{eval,run}.ts`, `cards/src/{dsl,dsl-validate,hidden}.ts`, `ai/src/search/lethal/`) and every consumer of what it touches: `restBlocked`/`rest()` callers, `hooks.rested`, `s.known` and `markKnown` (all callers), `viewOrder`/`zonesFor`/`project`'s known map/`determinize.ts`, `projectEvents`, the `untilEndOfTurn` duration kind and `endsAtEndPhase`.
3. Probes and committed tests in `engine/test/cards/review-op07/`: R1 (`it.fails`), and probes of the wave (`wave-probes.test.ts`, all pass): Hawkins's replacement against a return to hand, a trash and a bottom-of-deck by the opponent's effect (the author tests use only a K.O.); Hawkins + Bartolomeo on each player's turn; Morgans with two copies of one card, the discard first, the draw last.
4. Card names: Limitless card names in `.cache/cards/sets.json` for every Gloriosa printing (R1).
5. Random games with OP-07 forced in (new `engine/test/support/op07-decks.ts`: both seats an OP-07 Leader and 50 OP-07 cards in its colors; the wave cards forced four times each: KEEP OUT in Dragon, Hawkins and Bartolomeo in Bonney, Morgans in Lucci, Usopp in Vegapunk, Gloriosa and Ace in Hancock). The committed `engine/test/property/op07-games.test.ts` runs `games.ts` (invariants, replay hash, listed and unlisted actions) with those decks. A temporary wrapper (deleted) mocked `decks.ts` (`metaDecks`, `standardDecksFor`, `extraDecksFor`) to the same decks and ran the repository's `leaks`, `skeleton-diff` and `projection` properties unchanged.
6. `npm run build` and the bundle budget; `npm run typecheck`, `npm run lint`; the OP-07 tests.

## Findings

### R1 (3) OP07-041 Gloriosa: "other than [Gloriosa (Grandma Nyon)]" also excludes the cards named [Gloriosa]
- **Text:** "reveal up to 1 [Amazon Lily] or [Kuja Pirates] type card other than [Gloriosa (Grandma Nyon)]". The printed names (Limitless, `.cache/cards/sets.json`) are: OP07-041 and OP14-103 **Gloriosa (Grandma Nyon)**; OP17-046 and EB05-052 **Gloriosa** (both {Amazon Lily} / {Rocks Pirates}). A card name in brackets names exactly that name, so OP17-046 and EB05-052 are valid targets.
- **Script:** the data keeps all four as "Gloriosa" (names never carry a parenthetical, `cards/src/validate.ts`), and the script filters `not: { name: 'Gloriosa' }`, so OP17-046 and EB05-052 can never be added. The OP07-041 override's note records the data name but not this consequence; the independent g2 notes flagged it as "not probed".
- **Evidence:** `engine/test/cards/review-op07/OP07-041-gloriosa-name.test.ts`: the control (another OP07-041 is not a candidate) passes; `it.fails` "OP17-046 [Gloriosa], an {Amazon Lily} card with another name, can be added" (the candidates are `[]`).
- **Plausibility:** medium. OP17-046 is a blue 4-cost {Amazon Lily} [Blocker], a natural card in the same blue Hancock/Amazon Lily decks that run OP07-041.
- **Fix:** exclude by card id, not by name: `not: { id: ['OP07-041', 'OP14-103'] }` (or the DSL's equivalent; if there is no id filter, a `printedName` field on the two cards that the `name` filter can read). Update the script's ruling line and the override note; flip the `it.fails`. No other card names a parenthesized name that collapses this way (the `Mr.3(Galdino)` family keeps its parenthesis in the data).

### R2 (2) `npm run lint` fails on the batch
- `eslint`: 3 unused imports, `engine/test/independent/cards/OP07-042.test.ts:13` (`noDefence`), `OP07-043.test.ts:11` (`fill`), `OP07-075.test.ts:16` (`BLUE`).
- `prettier --check`: 50 files unformatted: 48 `engine/test/independent/cards/OP07-*.test.ts` (group 5 included), `engine/test/cards/OP07-019.test.ts` and `engine/test/independent/cards/helpers-op07-ind-g4.ts`.
- CI would fail on the PR. **Fix:** remove the three imports, `npx prettier --write` the listed files (as `6f1f26c6` did for OP-08).

### R3 (2) The player who plays Morgans is never shown the revealed hand except in the log
- The engine is right: `view.known` maps each known position of the opponent's hand to its card (`project.ts`). But nothing in `app/src` renders `view.known` (only `controller.ts` and `coach.ts` read it, to collect card ids), so the opponent's hand stays a row of card backs. The human learns the cards from the log lines ("Reveal X") and must remember which are still in the hand; the AI, which reads the view, knows exactly. The wave note ("no app change was needed") covers the log but not this.
- The same is true, before this batch, of a known deck top or a known Life card. **Fix:** in the opponent's hand row, show a known placeholder's card (face-up or as a small badge), keyed by the `known` map's handle; the known cards already lead the row.

### R4 (1) Stale text after the OP-08 order fix and the full batch
- OP07-053's `rulings` line and its OPEN-QUESTIONS row still say "one end for both cards, in the order picked"; since ENGINE_VERSION 0.5.22 (DECISIONS 2026-12-18) the owner chooses the order, and the independent test asserts it. Reword both.
- DECISIONS 2026-12-18 (the Play cap) says 216.2 KB; at the batch head the Play route is **216.4 KB** gz (`npm run build`, cap 217.0). The cap and the reasoning hold (the route is over 216 either way), but only 0.6 KB is left for the next set; say so in the entry.

### R5 (1) A rest cost with `owner: 'any'` validates, and now rests the opponent's cards as an effect
`cost()` in `cards/src/dsl-validate.ts` rejects `owner: 'opponent'` outside a replacement's payload but accepts `owner: 'any'` anywhere; `payCost` (`run.ts`) then rests any opponent card in the pick with `rest(..., 'effect', payer)`. No script uses it today (checked every `cost:` list). **Fix:** treat any owner other than `'you'` like `'opponent'` (only in `instead`, only Characters), as the `ko` cost does with `ownerYou`.

### R6 (1) Nits in scripts (no observable difference today)
- OP07-029: the [Blocker] condition uses `typeIncludes: 'Supernovas'` for the exact type [Supernovas]; no type contains it, so nothing changes; `type` would say what the card says.
- OP07-117 Egghead reads "set up to 1 [Egghead] type Character" as yours only, while OP07-051/052 read an unqualified "Character" as either player's. Setting an opponent's Character active never helps, so nothing is lost; a ruling line would record the choice.
- OP07-075 Slow-Slow Beam has `costOptional` on its [Counter] DON!! −1; the older OP07-076 Slow-Slow Beam Sword (same template, not in this diff) does not. Pick one template for "[Counter] DON!! −x:" and align them.

## Script versus card text

108 of 108 compared. Apart from R1, no mismatch in a cost, number, filter, owner, zone, duration, Once Per Turn, timing word or [Trigger]. Points most likely to be wrong, checked and right:

- **Leaders.** 001 one receiver, sources not the receiver, Leader allowed as a source (Q1 to Q3, R1); 019 Once Per Turn spent only when used (Q8), Q32 (Jinbe's played Character is not there yet); 038 optional, either player's Character (Q14); 059 Leader and up to 1 Character (Q17, Q18); 079 `mill 2` cost; 097 play or Life first, Events never played (Q28).
- **Colon-less vs after-colon "If":** 047, 058, 061, 063, 073, 074 pay the cost with any Leader or hand size; 013, 020, 032, 050, 052, 060, 062, 065, 066, 070, 078 are effect conditions; 034, 035, 094, 095, 096, 100, 105, 106, 107, 112, 115, 116, 119 "Then, if" read after the earlier step (Q25, Q26, Q27 count the Event in the trash; Q29, Q31 read Life after the draw or add).
- **Your Turn + On Play:** 014, 043, 088 one ability, no second boost (Q6, Q16, Q21).
- **Replacements:** 029 optional, Once Per Turn, a payable rest of an opponent Character (Q12, Q33), now probed against a bounce, a trash and a bottom-of-deck; 042 Moria needs another non-Moria Character (Q15).
- **Durations:** 018 and 099 `untilEndOfYourNextTurn` (Q5); 051 and 063 `untilEndOfOpponentsNextTurn`; 002 sets to 0 by the current power this turn (Q4, Q5).
- **Counting and arithmetic:** 091 `div` floors, 5 placed give +1000 (Q23); 023 rested cost-area DON!! only; 062/065/066/068/069/070/078 `donOnField`; 087 current cost 0; 098 fewer Life than the opponent.
- **Choosers:** 047 and 090 the opponent chooses from their hand; 093 the Lucci player chooses from the opponent's trash (Q24); 085 Stussy may trash herself (Q20).
- **Two picks:** 017 and 118 independent "up to 1" picks (Q7), 118 two different Characters (R16); 075 "up to 1 each".
- **[Trigger]s:** 008, 016, 017, 018, 035, 036, 037, 055, 056, 094, 095, 096, 098, 100, 101, 102, 103, 104, 105, 107, 109, 110, 111, 113, 114, 115, 116, 117 checked; 102/103 add the card to hand regardless (as OP12-109); 107 draws and trashes at 2 or more Life (Q29).
- **OP07-109 "Then, draw 1 card":** the draw sits inside the Life condition, as QA-OP08 Q19 rules the same template on OP08-079. Best supported reading; no change asked.
- **OP07-053 "in any order":** the OP-08 fix (0.5.22) asks the order; the independent test passes as `it`. Only the wording is stale (R4).

## Engine wave (step c)

| Gap | Check | Result |
| --- | --- | --- |
| G1 `untilEndOfYourNextTurn` | Maps to the existing `untilEndOfTurn` kind with `turn` + 1 on the opponent's turn, + 2 on your own; `endsAtEndPhase` ends it at 6-6-1-2 of that turn (`du.turn <= s.turn`, so a skipped check cannot strand it). Before this wave nothing created an `untilEndOfTurn` modifier, so no other card changes. A [Counter] is only ever used on the opponent's turn and a [Trigger] almost always is; the own-turn branch is a reading (OPEN-QUESTIONS). The modifier event names the kind, which the app does not word. | Correct. |
| G2 `revealHand` | Before this wave no path left a card known in the other player's hand: every `markKnown` target either stays in the deck or Life or is moved, and `moveCard` always calls `forget`. So `viewOrder`'s new branch is reached only after a `revealHand`. Known cards lead the row in card-id order (instance id to break ties), the placeholders count after them, the known map and the skeleton read the same order; the `CardRevealed` events carry no `keys`, so `projectEvents` drops their `instance` (no handle to link). The drawn card is hidden (Q22). Duplicates, a discard first and a later move: probed. Leak, skeleton-diff and projection with OP-07 decks: clean. Shown to the human only in the log: R3. | Correct; UX gap R3. |
| G3 rest an opponent Character instead | `restCostBlocked` is `restBlocked(..., 'cost')` for your own card (unchanged) and `restBlocked(..., 'effect', payer)` for the opponent's, used in `payable` and `selectRest`, so the replacement is offered only when it can be paid (Q12, Q33). `payCost` rests your own card as before (now naming the payer) and the opponent's as your effect. The validator limits it to a payload and to Characters, but not `owner: 'any'` (R5). Probed against a bounce, a trash and a bottom-of-deck. | Correct. |
| G4 `includeCosts` on `rested` | Every rest cost now passes the payer and the paying card to `hooks.rested`. Without `includeCosts` the watcher computes `byEffect` exactly as before (`reason === 'effect'`), and `rest()`'s `restBlocked` ignores `by` for a cost, so no other card changes (OP10-036, PRB02-009, OP14-070 keep their reading). Only OP07-031 opts in. Bartolomeo with Hawkins's rest on each player's turn: probed. | Correct. |
| ENGINE_VERSION | Not bumped; right by the argument above (no recorded game reaches the new paths; the five cards' games carry a different scripts hash). The golden and record tests pass. | Agree. |
| Play route cap | 216.4 KB gz at the batch head, cap 217.0 (raised from 216 by DECISIONS 2026-12-18). The entry is sound (it says what the route gained and why no cheap saving exists); its figure is stale and the headroom is thin (R4). | Sound. |

## Readings taken (step 5)

Every OP-07 row of OPEN-QUESTIONS "Readings taken" is the best supported reading; none contradicts an official ruling. Notes: Hawkins's rest as the controller's effect (R2 of the audit) is the reading that makes Q33 ("cannot be rested") a natural consequence; Bartolomeo counting either player's Character follows "a Character" with no "your"; Morgans' trash before the reveal follows the sentence order. The OP07-053 row is stale (R4). R1 needs no reading: the printed names settle it.

## Disagreements settled

| Test | Ruling |
| --- | --- |
| OP07-053 "in any order" (g3) | Already settled by the OP-08 fix round (0.5.22); the test now passes as `it`. |
| OP07-039, OP07-036 encodings (g2 notes) | Not disagreements: the tests accept either encoding, and the engine's answers are legal. |
| OP07-041 second Gloriosa not probed (g2 notes) | Settled against the script: R1. |
| OP07-109 "Then, draw" (g4 note) | Script right (QA-OP08 Q19 template). |
| Group 5 (018, 029, 031, 090, 099) | No disagreements. |

## Random games (step 6)

- `op07-games.test.ts` (games.ts checks): 40 games at the push seed, then 200 each at `PROPERTY_SEED` 24301, 7777 and 9001 (`OP07_GAMES=200`): 640 games, about 128,500 actions, all pass (results: 486 by damage at 0 Life, 114 by deck out; no capped game, no Anomaly). Another 40 at the default seed while setting up: 680 in all.
- Leak, skeleton-diff and projection with OP-07 decks on both seats (temporary wrapper, deleted): at `ENGINE_GAMES=1500`, and at `ENGINE_GAMES=4500 PROPERTY_SEED=5150` (300 runs of each leak property, 750 seeds of each skeleton mode, 450 projection runs): clean. The wrapper's meta-mode variants do not apply (they index the pinned meta lists and pin a position of a meta game) and were not counted.
- No leak, skeleton difference, foreign-decision problem, invariant or replay failure.

## Checks run

- `npm run typecheck`: pass. `npm run lint`: fails on the batch (R2); the review's own files pass eslint and prettier.
- `engine/test/cards/OP07*`, `engine/test/independent/cards/OP07*`, `engine/test/cards/op07-wave`, `engine/test/qa/qa_op07`, `engine/test/cards/review-op07`, `engine/test/qa-ledger.test.ts`, `cards/test`: all pass, 1 expected fail (R1).
- `npm run build` and the bundle budget: pass (Play 216.4 KB gz, cap 217.0).

## Recommendations (in order)

1. R1: exclude by card id (OP07-041, OP14-103) instead of by name; flip the `it.fails`.
2. R2: fix the three unused imports and format the listed files before the PR.
3. R3: show the known cards of the opponent's hand in the app.
4. R4 to R6: reword the stale lines; tighten the rest-cost validator; the nits.

## Fix round (2026-12-18, lead)

- **R1 fixed.** OP07-041 and OP14-103 carry their printed name "Gloriosa (Grandma Nyon)" (overrides `fields.name`; `cards/src/validate.ts` allows that one printed parenthetical in `PRINTED_PARENTHETICAL_NAMES`). The script excludes `name: 'Gloriosa (Grandma Nyon)'`, so OP17-046 and EB05-052 [Gloriosa] can be added. The pinning test is now `it` and passes.
- **R2 fixed.** The three unused imports are gone and the batch's files are Prettier-formatted; `npm run lint` passes.
- **R3 deferred** (severity 2, app): the board does not show `view.known`, so Morgans's reveal is visible only in the log. Listed in `docs/BACKLOG.md`; the Play route has 0.6 KB left under its cap, and the display belongs with the AI-data split that makes room.
- **R4 fixed** for OP07-053 (the ruling line and its OPEN-QUESTIONS row name the order decision). The cap entry is replaced on main by the 2026-12-18 "217 KB" entry, which reports the Deploy build's measure.
- **R5, R6 accepted** (severity 1, no card affected): noted for the next validator pass.

## Re-review of the fixes (2026-12-18)

**Verdict: PASS.** Scope: commit f016e74a only.

- **R1.** The script now excludes `name: 'Gloriosa (Grandma Nyon)'`. Only OP07-041 and OP14-103 carry that name (override files with the official-list source; data regenerated, manifest "override: name" 13 to 15). OP17-046 and EB05-052 stay [Gloriosa]. With the script line reverted to `'Gloriosa'`, `review-op07/OP07-041-gloriosa-name.test.ts` fails (both tests); restored, it passes. The validator exception is a one-entry set (`PRINTED_PARENTHETICAL_NAMES`, that exact string); every other trailing parenthetical is still rejected. Other uses of "Gloriosa" (OP17-046, EB05-052 scripts and tests, kits, app plans and scenarios) address [Gloriosa] and are unaffected; the full suites below pass.
- **R2.** `npm run lint` (eslint and prettier --check) passes.
- **R4.** The OP07-053 ruling and its OPEN-QUESTIONS row now say one end for both cards, then the owner orders the pair (DECISIONS 2026-12-18); accurate against the script.
- **Test reformatting.** Of 64 files, 59 are identical to the previous version once whitespace, commas, parentheses and quote style are ignored. The other 5 were read: OP07-019 (quote style and wrapping), OP07-042, -043, -075 (unused imports removed, wrapping), and the R1 test (`it.fails` to `it`). No logic change.
- `npm run typecheck` clean. `vitest run cards/test engine/test/cards/OP07 engine/test/independent/cards/OP07 engine/test/cards/review-op07 engine/test/qa-ledger.test.ts`: 255 files, 8923 tests passed.
