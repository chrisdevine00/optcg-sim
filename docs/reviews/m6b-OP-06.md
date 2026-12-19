# M6b review: OP-06 "Wings of the Captain" (111 scripts) and engine wave G1 to G4

**Reviewer:** independent adversarial review (subagent), runbook `docs/runbooks/new-set.md` step f. Brief: find what is wrong; no stake in the scripts.
**Build reviewed:** `cards/OP-06` at `3b4ecb35` (everything in `git diff main...cards/OP-06`, main with OP-07 merged in): 111 scripts in `cards/effects/OP-06/` (the 8 vanilla cards and the keyword-only OP06-087 need none), the OP-06 engine wave G1 to G4 (`docs/research/m6b-wave-op06.md`, `engine/test/cards/op06-wave/`), author tests `engine/test/cards/OP06-*`, independent tests groups 1 to 5 and `DISAGREEMENTS-OP-06-g1..g5.md`, the Q&A ledger `docs/research/qa-audit/qa_op06.json`, the readings (`docs/research/OP-06-scripting-g*.md`, OPEN-QUESTIONS "Readings taken"), and the Play route cap. No script or engine file was changed.

**Rule:** severity 4 = crash, hidden-information leak or wrong game result; 3 = a card does something different from its text or ruling, or the batch cannot merge as is (blocks the merge); 2 = minor, edge or test gap; 1 = nit.

**Verdict: FAIL.** Two severity 3: R1 (OP06-116 Reject adds a Life card after its K.O. mode; the official Q&A puts the "Then" inside the damage mode) and R2 (`npm run build` fails: the Play route is 222,210 bytes gzipped, 2 bytes over its 217 KB cap). Three severity 2 (R3 lint fails; R4 the ledger's Q50 belongs to OP06-107, not Hiyori; R5 the two Hody Jones `it.fails` are a test-helper artifact, the engine is right), two severity 1. The engine wave holds up: no crash, leak, skeleton or projection failure with OP-06 decks on both seats, no invariant or replay failure in 640 random OP-06 games, and the `flow.ts` change alters no other card wrongly. The other 110 scripts match their text and every official Q&A row.

## Method

1. Dumped all 111 scripts beside `cards/data/sets/OP-06.json` (labels stripped) and compared each clause (targets and owners, "up to" vs exact, cost and power boundaries, `type` vs `typeIncludes`, durations, Once Per Turn, `[Your Turn]`, colon-less "If" vs "If" after a colon, costs vs effects, optionality, [Trigger]s, chooseOne modes), reading every script whose text has "then", "if", "up to", a cost, a duration or a choice. Read the official Q&A (`.cache/qa-audit/qa_op06.txt`, 61 rows) against each script and the ledger.
2. Read the wave diff (`engine/src/{actions,derive,flow,state}.ts`, `effects/{eval,layers,run}.ts`, `cards/src/{dsl,dsl-validate,hidden}.ts`, `app/src/play/game/text.ts`) and every consumer of what it touches: `byOpponentEffect`, `collectReplacements`, `hooks.removed`, every `kind: 'cost'` cause in `run.ts`, `fieldCost`/`payable`, `shuffleDeck` (keys renewed, `known` cleared), `checkAttack`, `leaderMods`, the lethal bound (`ai/src/search/lethal/bound.ts`, an upper bound, so a new restriction only loosens it).
3. Probes and committed tests in `engine/test/cards/review-op06/`: R1 (`it.fails`), R4, R5 (both pass).
4. Random games with OP-06 forced in (new `engine/test/support/op06-decks.ts`, see below) through the committed `engine/test/property/op06-games.test.ts` (games.ts: invariants, replay hash, listed and unlisted actions). A temporary wrapper (deleted) mocked `decks.ts` to the same decks and ran `leaks`, `skeleton-diff` and `projection` unchanged; a temporary counter (deleted) checked that the wave cards really resolve in those games.
5. `npm run build` and the bundle budget (exact bytes); `npm run typecheck`, `npm run lint`; the OP-06 tests.

## Findings

### R1 (3) OP06-116 Reject: the K.O. mode also adds a Life card to the hand
- **Text** (data, as Limitless prints it): "[Main] Choose one: • K.O. up to 1 of your opponent's Characters with a cost of 5 or less. • If your opponent has 1 Life card, deal 1 damage to your opponent. Then, add 1 card from the top of your Life cards to your hand." The data puts "Then, ..." on its own line, which made the layout look ambiguous.
- **Ruling:** the official Q&A (QA-OP06 Q61, `qa_op06.txt` lines 556 to 566) quotes the option the player *chose* as the whole sentence "If your opponent has 1 Life card, deal 1 damage to your opponent. Then, add 1 card from the top of your Life cards to your hand." So the "Then" is part of the second bullet. The K.O. bullet ends at "or less."; nothing follows it.
- **Script:** mode 1 is `[ko, move lifeTop to hand]`. The scripting reading (audit R15, OPEN-QUESTIONS row "The add follows either mode") rests on the separate line. Q61's "No" fits either reading, but its quotation of the option does not: Bandai names the option with the "Then" in it.
- **Evidence:** `engine/test/cards/review-op06/OP06-116-reject-then.test.ts`: control (the K.O.) passes; `it.fails` "the K.O. mode adds no Life card to the hand" (Life goes 4 to 3). Same as the independent g4 `it.fails`.
- **Plausibility:** low in play (Reject is banned in Standard and Extra since 2024-06-21), but the card is selectable wherever bans are off, and the script contradicts the ruling's wording.
- **Fix:** drop the `move lifeTop` step from mode 1. Reword the OPEN-QUESTIONS row and audit R15 (the alternative was right), the scripting g4 line, flip both `it.fails` to `it`, and add an author test.

### R2 (3) `npm run build` fails: the Play route is 2 bytes over its cap
- At the batch head the Play route is **222,210 bytes gzipped = 217.002 KB** (`routeSizes` from `scripts/bundle-routes.ts` on the local build; printed as "217.0 KB gz ... cap 217.0"); the cap is 217 × 1024 = 222,208. `scripts/bundle-budget.ts` exits 1 ("Route Play: 217.0 KB gz is over its cap of 217.0 KB."), so `npm run build` fails; CI measures about 0.2 KB more. The wave note's "217.0 KB, within its 217 KB cap (`bundle-budget.ts` passes)" was measured before the last merge of main.
- The rule "the app must build and run at every commit on `main`" cannot hold if this merges.
- **Fix:** a saving in the Play route (the R3 deferral of the OP-07 review already pointed at the AI-data split), or a raise of the cap with a DECISIONS entry that names what the route gained (the OP-06 wave: `shuffleIn`, `attackBarredForPlayer`, `moveCostBlocked`, the `canAttackActive` layer, the costText branch). Either way leave headroom for the next set; a raise to exactly the measured size breaks again at the next wave.

### R3 (2) `npm run lint` fails on the batch
- `eslint`: `engine/test/independent/cards/OP06-006.test.ts:10` (`act` unused) and `engine/test/independent/cards/OP06-114.test.ts:9` (`C` unused, group 5 at `3b4ecb35`). Prettier passes.
- **Fix:** remove the two imports.

### R4 (2) The ledger's Q50 is OP06-107's ruling; Hiyori's real Q50 is untested and her `it.fails` asserts the wrong thing
- The Q&A PDF prints each card's label under its question (QA-OP06 Q15, "If I play this Character but do not rest any Characters or DON!! cards...", sits above the "OP06-035 Hody Jones" label; the ledger maps it right). Read that way, lines 455 to 471 of `qa_op06.txt` say: "Do I need to reveal the card added from my hand to my Life cards...? No. Place the card on the top of your Life cards face-down without showing it" is **OP06-106 Hiyori**; "Can I use this card's [On Play] effect to add OP01-041 Kouzuki Momonosuke to my Life cards? No" is **OP06-107 Momonosuke** ("other than [Kouzuki Momonosuke]"), whose script already excludes it (`OP06-107.test.ts` covers it as "Q51").
- So no engine gap exists: the ledger row Q50 (`OP06-106`, `engine-gap`) has OP06-107's question, Q51 is a paraphrase of the same, and Hiyori's own ruling (no reveal) has no row. `engine/test/cards/OP06-106.test.ts` keeps an `it.fails` that would, if "fixed", bar Hiyori from adding OP01-041, which her text allows.
- **Evidence:** `engine/test/cards/review-op06/OP06-106-q50.test.ts` (passes): Hiyori adds OP01-041 face-down, and the opponent's projected events do not name it.
- **Fix:** ledger Q50 → OP06-106, "the card added from the hand goes to Life face-down, not shown to the opponent", `tested` (the review test or an author test); Q51 → OP06-107 with the OP01-041 wording; delete the `it.fails` in `OP06-106.test.ts`. The other 60 rows are mapped right (checked against the label order).

### R5 (2) OP06-035 Hody Jones: the two `it.fails` are a test-helper artifact; the engine is right
- **Disagreement (g2):** "with the opponent holding 3 active DON!! the engine rests 2 DON!! at once without asking."
- **What happens:** the engine asks one choice of up to 2 over the opponent's Characters and their DON!! class (`selectRest`, `counts` [1, 1, 1, 3]). The independent `play()` helper (`engine/test/independent/helpers.ts`, `payFromActive`) answers any choice of the acting player that holds a `{ from: 'costActive' }` candidate as if it were the play cost, so it picked the opponent's DON!! twice for the player. Hody's 7 cost is paid from 7 active DON!! with no choice, so the first choice the helper meets is Hody's effect.
- **Evidence:** `engine/test/cards/review-op06/OP06-035-total-of-two.test.ts` (passes): played with `g.act`, the choice offers the Characters and the DON!! class; 1 Character + 1 DON!! and 2 Characters both work.
- **Fix:** in the two tests, play with `g.act({ type: 'playCard' })` and flip them to `it`; make `payFromActive` act only on a cost choice (`decision.role === 'cost'`), so no other test is answered behind its back. Close the g2 entry.

### R6 (1) The `flow.ts` change has no test where OP09-101 meets an opponent's replacement or watcher
The change makes an opponent's cost count as their effect for `leaveField` replacements and `removed` watchers with `cause: 'opponentEffect'`. Own costs are unchanged (`by === owner`), and the only costs that move an opponent's field card are the four G1 cards and OP09-101's Life cost (the validator takes an opponent's field card only in a move cost; the OP-07 rest form is not a removal, and `trashSelf` is self). For OP09-101 this brings the engine in line with M6b-Q78, which already said replacements apply; before the wave the replacement check ignored costs. No behavior of another card changed wrongly. Only the G1 path is tested (`g1-move-cost-either-owner.test.ts`, the watcher). **Fix:** one test of OP09-101 against an opponent's "if this Character would be removed by your opponent's effect, instead" Character.

### R7 (1) Stale text
- `m6b-wave-op06.md` "Results" says the Play route passes at 217.0 KB (R2).
- `DISAGREEMENTS-OP-06-g2.md` and `-g4.md` entries to close when R1 and R5 are fixed.

## Script versus card text

111 of 111 compared. Apart from R1, no mismatch in a cost, number, filter, owner, zone, duration, Once Per Turn, timing word or [Trigger]. Checked and right:

- **Leaders.** 001 cost before the colon, then the rested DON!! "up to 1"; 020 the cost limit on Characters only, the Life restriction even when nothing was rested; 021 chooseOne; 022 Life condition, up to 2 rested DON!! to one Character; 042 donReturned any cause, own turn (Q18, Q60); 080 two rest-DON!! plus a hand trash, the cost card a candidate (Q39).
- **"If ... Then":** 024, 028, 029, 030 the Life add inside the Leader condition (Q11, Q14 add it when nothing else happens); 034 and 035 unconditional (Q15); 038 "that card" bound, rested cards counted as Q16/Q17; 074 bound and current power (Q32 to Q38); 115 the trash inside the 0-Life condition.
- **After-colon "If":** 060, 063, 064, 066, 068, 071, 098 pay the costs with any Leader.
- **Owner either way:** 046, 053, 058, 081 "a Character" of either player; 043, 102, 111, 114 the G1 cost (Q19, Q48, Q52, Q53).
- **Choosers:** 044, 051, 092 mode 2, 093 the opponent chooses; 097 blind (as OP17-075).
- **Order:** 056 and 058 the owner orders and the other player is not told (Q25 to Q28); 086 the player picks which is active, one alone is active (Q44, Q57, Q58).
- **Durations:** 006 and 009 `untilStartOfYourNextTurn`; 023 `untilEndOfOpponentsNextTurn` (Q9); 096 marks the Characters present (as OP08-038).
- **Counts and thresholds:** 061/065/067/069/072/077 `donOnField`, 072 yours + 2 <= theirs (Q31); 085 floor of trash / 5; 100 cost <= opponent's Life; 103 power exactly 0 (Q49).
- **[Trigger]s:** 013, 018, 019, 023, 031, 039, 040, 041, 056, 058, 059, 077, 078, 095, 096, 097, 100 to 104, 108 to 112, 116 checked.
- **Wave cards:** 026 restriction on the player even with nothing set active (Q12, Q13); 047 whole hand, unrevealed, shuffle, draw 5 even from an empty hand; 110 `canAttackActive` with 2 DON!!.

## Engine wave (step c)

| Gap | Check | Result |
| --- | --- | --- |
| G1 move cost on either player's card | `payable` and `fieldCost` filter the same way (`moveCostBlocked`: only an opponent's `removalProof` card), so the ability is offered exactly when a card can pay (Q19). The card goes through `pushRemove` with cause `cost` by the payer, so `runRemove` stops a protected card (as M6b-Q78) and a replacement that keeps the card makes `fieldCost` stop with `costNotPaid`. Own cards are selected and paid as before. The validator keeps "this card" to `you`, exactly 1, top or bottom. | Correct. |
| `flow.ts`: an opponent's cost is their effect | See R6: only the G1 cards and OP09-101 can reach it; own costs unchanged; OP09-101 now matches M6b-Q78. | Correct; test gap R6. |
| G2 `position: 'shuffle'` | Hand cards move unrevealed (the opponent's projection names none; group 5 and the wave test check it), then `shuffleDeck` draws from the seeded RNG, renews every deck card's key and drops both players' `known` for that deck. The card-id order of the move is erased by the shuffle. Only from a hand or trash. Leak, skeleton-diff and projection with Pudding in the decks: clean. | Correct. |
| G3 player `cannotAttackTarget` | A `playerCannotAttackTarget` modifier on the player's Leader, read in `checkAttack` for every attacker of that player, so a Character played later is covered (Q12); earlier attacks are untouched (Q13); `thisTurn`. The lethal bound ignores it, which only loosens an upper bound. | Correct. |
| G4 permanent `canAttackActive` | Added at the restriction stage while the conditions hold (2 DON!!); `derive` and `checkAttack` read the same `attackActive` modifier as the timed form. | Correct. |
| ENGINE_VERSION | Not bumped. Agree: the new paths are reached only by the new scripts or by OP09-101 meeting a `cause: 'opponentEffect'` replacement or watcher, which no recorded game has; the golden and record tests pass. | Agree. |
| Play route cap | 222,210 B gz, cap 222,208 (R2). | Fails. |

## Readings taken

Every OP-06 row of OPEN-QUESTIONS "Readings taken" is the best supported reading except OP06-116 (R1). Notes: OP06-095's count of chosen (not K.O.'d) Characters differs only when a replacement saves one, which no {Thriller Bark Pirates} cost-2 Character has today; OP06-043/-102/-111/-114's "the cost is part of the effect" is the reading that keeps G1 consistent with OP09-101 and M6b-Q78.

## Disagreements settled

| Test | Ruling |
| --- | --- |
| OP06-035 "a total of 2" (g2, two `it.fails`) | Engine right; the tests' `play` helper answered the choice (R5). |
| OP06-116 "Then" after the K.O. mode (g4) | Settled against the script (R1). |
| QA-OP06 Q50, OP06-106 Hiyori (ledger `engine-gap`) | Not Hiyori's ruling: it is OP06-107's, already met; Hiyori's real Q50 (no reveal) holds (R4). |
| Groups 1, 3, 5 | No disagreements. Their "not reproducible" notes (OP06-074 Otama, OP06-072 opponent's DON!! return, OP06-076 opponent's turn) are scenery gaps, not engine gaps. |

## Random games

Decks (`engine/test/support/op06-decks.ts`): both seats an OP-06 Leader and 50 OP-06 cards in its colors, the wave cards forced four times each: Hody Jones 026 and 035; Perona 026 and the cost-1 Stage 098; Yamato 102, 110, 111, 114, 116 and the cost-1 Stage 117; Reiju 043, 047 and the cost-1 Stage 079; Moria 098; Uta 079.

- `op06-games.test.ts`: 40 games at the push seed, then 200 each at `PROPERTY_SEED` 24301, 7777 and 9001 (`OP06_GAMES=200`): **640 games**, about 117,000 actions, all pass (486 by damage at 0 Life, 154 by deck out; none capped, no Anomaly).
- In 200 of those games (temporary counter): Pudding resolved 17 times (203 shuffles in all), Koushirou 52 (52 player restrictions), Kamakiri 12, Braham 14, Wyper 38, Aramaki 10 activations (36 Stages to a deck), Nekomamushi played 32 times, Hody 50, Reject 35.
- Leak, skeleton-diff and projection with OP-06 decks on both seats (temporary wrapper, deleted): at `ENGINE_GAMES=1500`, and at `ENGINE_GAMES=4500 PROPERTY_SEED=5150`: the leak properties, both skeleton modes and the projection test pass. The wrapper's meta-mode variants index the pinned meta lists and pin a meta game position, so they do not apply and were not counted.
- No leak, skeleton difference, foreign-decision problem, invariant or replay failure.

## Checks run

- `npm run typecheck`: pass. `npm run lint`: fails on the batch (R3); the review's files pass eslint and prettier.
- `cards/test`, `engine/test/cards/OP06*`, `engine/test/independent/cards/OP06*`, `engine/test/cards/op06-wave`, `engine/test/cards/m6b-w5`, `engine/test/cards/review-op06`, `engine/test/qa-ledger.test.ts`, `engine/test/qa/qa_op06.test.ts`: all pass; 5 expected fails (R1 twice, R5 twice, the R4 Hiyori test).
- `npm run build`: fails at the bundle budget (R2, Play 222,210 B gz = 217.002 KB, cap 217.0).

## Recommendations (in order)

1. R1: remove the Life add from Reject's K.O. mode; reword the reading; flip the `it.fails`.
2. R2: make room in the Play route or raise the cap with a DECISIONS entry and headroom.
3. R3: remove the two unused imports.
4. R4: fix the ledger rows Q50 and Q51 and delete Hiyori's `it.fails`.
5. R5: fix the two Hody tests and the `payFromActive` helper.
6. R6, R7: the OP09-101 replacement test; the stale lines.

## Fix round

Branch `cards/OP-06`, runbook step g. Each finding is its own commit.

- **R1 (fixed):** `cards/effects/OP-06/OP06-116.ts` mode 1 (K.O.) no longer moves a Life card to the hand; the add stays inside the damage mode's 1-Life condition (Q61). `textHash` unchanged (text unchanged). The review's `it.fails` and the group-4 independent `it.fails` are now `it`; the author test `engine/test/cards/OP06-116.test.ts` expects no Life card after mode 1 (also when no Character is chosen). The OPEN-QUESTIONS row and `OP-06-scripting-g4.md` (R15 line and row) now give the damage-mode-only reading; `DISAGREEMENTS-OP-06-g4.md` has a "Resolved" note.
- **R2:** not touched (another agent is making room in the Play route).
- **R3 (fixed):** the unused `act` (OP06-006) and `C` (OP06-114) imports removed; also the `canPick` import that R4 left unused in `OP06-106.test.ts`. `npm run lint` passes.
- **R4 (fixed):** ledger `qa_op06.json` Q50 is now OP06-106 Hiyori, "face-down, not shown to the opponent", `tested`, citing `review-op06/OP06-106-q50.test.ts`; Q51 is OP06-107 with the OP01-041 wording, citing its existing test `OP06-107.test.ts` ("cannot add itself or another card named [Kouzuki Momonosuke] (Q&A OP06 Q51)"). Hiyori's misread `it.fails` is deleted from `OP06-106.test.ts`.
- **R5 (fixed):** `payFromActive` in `engine/test/independent/helpers.ts` now acts only when the decision's `purpose` is `cost`. The two OP06-035 `it.fails` are plain `it` tests with the choices made through `g.act` (1 Character + 1 DON!!, and 2 Characters with the opponent holding active DON!!). `DISAGREEMENTS-OP-06-g2.md` has a "Resolved" note. The helper change was run against all of `engine/test/independent`: no other test changed.
- **R6 (fixed):** `engine/test/cards/OP09-101.test.ts` has a test with an opponent Character whose replacement is "if this would be removed by your opponent's effect, instead rest this Character": Kuzan's placement cost sees it as an opponent effect, the Character stays (rested), the cost is not paid, nothing is trashed.
- **R7 (fixed):** `m6b-wave-op06.md` "Results" no longer claims the Play route passes (it points at R2); the g2 and g4 disagreement files carry their resolution notes.

## Re-review of the fixes

Scope: commits `75a21e84..f6d9881b` on `cards/OP-06` (head e355f17e). Verdict: **PASS**.

- **R1:** mode 1 (K.O.) adds no Life card, mode 2 does; agrees with Q61. With only the script change reverted, 4 tests fail (the review test, the independent test, and 2 author tests); restored.
- **R2:** `npm run build` passes. Route Play 206.7 KB gz, cap 217.0.
- **R3:** the three unused imports are gone; `npm run lint` and `npm run typecheck` pass.
- **R4:** ledger Q50 (OP06-106, face-down, not shown) and Q51 (OP06-107, OP01-041 wording) match `qa_op06.txt`. Hiyori's misread `it.fails` is gone.
- **R5:** `payFromActive` answers only `purpose: 'cost'` decisions. Both Hody Jones tests make the mixed or two-Character pick through `g.act` and assert the outcome.
- **R6:** the OP09-101 replacement test is real and passes.
- **R7:** the stale bundle line is corrected and the disagreement notes carry resolutions.

Tests: 254 files, 9405 tests pass (the requested set, the review folder, OP09-101, and the QA ledger test).
