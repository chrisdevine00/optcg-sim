# M6b review: OP-05 "Awakening of the New Era" (109 scripts) and engine wave G1 to G6

**Reviewer:** independent adversarial review (subagent), runbook `docs/runbooks/new-set.md` step f. Brief: find what is wrong; no stake in the scripts. Most of the effort went to G6, the extra turn of OP05-119 Monkey.D.Luffy.
**Build reviewed:** `cards/OP-05` at `5348b19e` (everything in `git diff main...cards/OP-05`; the branch is cut from `e0431205` and does not contain EB-01, which is on `main` since): 109 scripts in `cards/effects/OP-05/`, the OP-05 engine wave G1 to G6 (`docs/research/m6b-wave-op05.md`, `engine/test/cards/op05-wave/`), ENGINE_VERSION 0.5.23 with its goldens and drill banks, the `cards/src/optional-cost.ts` exemption, author tests `engine/test/cards/OP05-*`, independent tests and `DISAGREEMENTS-OP-05-g1..g5.md`, the Q&A ledger `docs/research/qa-audit/qa_op05.json`, the readings (`docs/research/OP-05-scripting-g*.md`, OPEN-QUESTIONS "Readings taken"), the overrides, and the Play route cap. No script or engine file was changed.

**Rule:** severity 4 = crash, hidden-information leak or wrong game result; 3 = a card does something different from its text or ruling, or the batch cannot merge as is (blocks the merge); 2 = minor, edge or test gap; 1 = nit.

**Verdict: PASS.** No severity 3 or 4. One severity 2 (R2: the branch no longer merges cleanly with `main`; five generated or doc files conflict, routine, but goldens and drill banks must be re-checked after the merge) and four severity 1 (R1 a latent extra-turn hand-off gap no printed card can reach today; R3 parity left in the AI and coach; R4 the OP05-030 Q13 row is tested only in part; R5 nits). The G6 hand-off holds in every place that assumed alternating turns: durations, Once Per Turn, the first-turn rules, the DON!! and Draw Phases, views, hash, replay and the scenario refusal. No crash, leak, skeleton or projection failure with OP-05 decks; no invariant or replay failure in 1,040 random OP-05 games, 16 of which granted an extra turn (15 taken; one game ended in the granting turn). The 109 scripts match their text and every official Q&A row. `npm run build` passes: the Play route is 207.4 KB gzipped, cap 217 KB.

## Method

1. Dumped the 109 scripts beside `cards/data/sets/OP-05.json` and compared each clause (owners and targets, "up to" against exact, cost and power boundaries, durations, Once Per Turn, `[Your Turn]` / `[Opponent's Turn]`, colon-less "If" against a cost colon, costs against effects, optionality, [Trigger]s, chooseOne modes, "Then" against "If you do"). Read the official Q&A (`.cache/qa-audit/qa_op05.txt`, 48 rows, each card's label printed after its questions) against each script and every ledger row, and checked that each ledger row's named test exists.
2. Read the G6 diff (`engine/src/{flow,state,actions,api,project,queries,hash,determinize,scenario-of,record}.ts`, `effects/{eval,run}.ts`, `cards/src/{dsl,dsl-validate,hidden}.ts`, `app/src/play/game/{Game.tsx,text.ts}`) and grepped `engine/src`, `ai/src`, `app/src` and `cards/src` for every place that reasons about whose turn comes next: `turn % 2`, `turn / 2`, `turn - 1`, `turn + 1`, `turn + 2`, `turn <= 2`, `turn === 1`, `s.active`, `other(`, `activePlayer`, `ownTurn`. Each `Duration` kind, `endsAtEndPhase`, the Refresh-Phase expiries, `fireDelayed` / `fireDelayedMain`, `played`, `hist`, `oncePerTurn`, `placeDon` and the Draw Phase skip, `firstTurnOf`, `turnIndex`, `scenarioOf` and its caller in `ai/src/search/drills/from-flag.ts`, record snapshots, and the save seam (`app/src/play/save-game.ts`, records only, so a replay rebuilds `extra`).
3. Read the G1 to G5 primitives, the optional-cost exemption and its tests, both settled disagreements (OP05-087, OP05-096) against their sources.
4. Probes as committed tests in `engine/test/cards/review-op05/g6-extra-turn-probes.test.ts` (9 tests: R1 as `it.fails` with its control; Once Per Turn across the extra turn; its Draw and DON!! Phases; a duration made by the other player around it; the views; the scenario refusal; OP05-119 with OP05-100 Enel and with OP05-074 Kid).
5. Random games with OP-05 forced in: new `engine/test/support/op05-decks.ts` (the Luffy Leader drawn three times as often; every Luffy deck runs 4 OP05-119, 4 OP05-074 Kid, 4 OP05-073, 4 OP05-077; the other Leaders run their wave cards four times) and the committed `engine/test/property/op05-games.test.ts`: games.ts (invariants after every action, replay hash, listed actions reduce, unlisted actions throw) and a second property that counts the extra turns and checks each is taken by the player owed it, right after the granting turn, and that such a game replays to the same hash. The review ran `OP05_GAMES=640 OP05_EXTRA_GAMES=400` (defaults 40 and 60): 640 games (113,317 actions, 515 won on damage, 125 decked out, none capped) and 400 games with 16 extra turns granted and 15 taken. Temporary wrappers (deleted) mocked `decks.ts` to OP-05 decks and ran `leaks`, `skeleton-diff` and `projection` unchanged with `ENGINE_GAMES=2000`: 12 of 12 pass.
6. `npm run typecheck`, `npm run lint`, `npm run build` (bundle budget); the OP-05 tests (`engine/test/cards/OP05-*`, `op05-wave`, independent OP05, `cards/test`: 241 files, 9,716 tests pass) and the full `vitest run` (see Results).

## Findings

### R1 (1) An extra turn granted on the opponent's turn is swallowed (latent)
- **Text:** "Then, take an extra turn after this one." The DSL doc (`cards/src/dsl.ts`, `extraTurn`) and DECISIONS read it as "when the current turn ends, the controller takes the next turn ... then turns alternate again".
- **What the engine does:** `endPass` (`engine/src/flow.ts`) takes the first owed player as the next turn player. When the grant is made on the opponent's turn, the next turn is the controller's anyway, so the owed turn is spent on the turn they were due: the controller gets one turn (marked extra), then the opponent. "After this one" on the opponent's turn should give the controller their extra turn and then their normal turn.
- **Reachability:** none today. OP05-119 is the only card that grants an extra turn and its grant is an [On Play] with DON!! −10; no printed card plays a cost-10 {Straw Hat Crew} / {The Four Emperors} Character on the opponent's turn (searched every set's text for off-turn "play ... from your hand" without a cost cap below 10: P-090 and OP16-031/041 are {Big Mom Pirates} or [Prisoner of Impel Down] only). Hence severity 1.
- **Evidence:** `g6-extra-turn-probes.test.ts` "R1 (latent)": the control (the grant is made; turn 5 is p1's, extra) passes; `it.fails` "p1 then takes their normal turn too" (turn 6 is p2's).
- **Fix:** either note the restriction in the `extraTurn` doc comment and the OP05-119 reading (owed turns are only granted on the controller's own turn) or, in `endPass`, skip the shift when `taker` is the player who would be next anyway and keep counting it as owed (`owed` then holds it for one more hand-off). A one-line `if (s.active !== you)` assertion in `run.ts` would make the assumption loud.

### R2 (2) The branch no longer merges cleanly with `main`
- `main` moved to `bd7bd1b9` (EB-01 merged) after `cards/OP-05` was cut at `e0431205`. `git merge cards/OP-05` into `main` conflicts in `cards/data/coverage-report.json`, `cards/data/manifest.json`, `docs/DECISIONS.md`, `docs/OPEN-QUESTIONS.md` and `docs/STATUS.md`; `engine/src/effects/run.ts` and `engine/src/flow.ts` auto-merge (EB-01 changed `eval.ts`, `run.ts` and `flow.ts` without a version bump, `main` is still 0.5.22).
- The conflicts are the usual ones (two generated files and three docs), not code. But the goldens and drill banks recorded at 0.5.23 on this branch were made without EB-01's engine change, so they must be re-run after the merge, not carried over.
- **Fix:** merge `main` into `cards/OP-05` (as EB-01 did), regenerate `manifest.json` and `coverage-report.json` with their scripts rather than hand-merging, union the three docs, then re-run the gates (`golden`, `drills:bank` check, the OP-05 and EB-01 tests, `npm run build` for the Play size).

### R3 (1) Turn parity left in the AI, the coach and the Train page
G6 replaced parity in the engine (`turnsOf`), but three consumers still count turns from the turn number:
- `ai/src/playbook.ts` `ownTurn(turn, first)` (used by `search/heuristic.ts` for the game stage, `search/pirate.ts`, `search/why.ts`);
- `app/src/train/combos.ts` `ownTurn(v) = ceil(turn / 2)` (the turn plan and combo chips in `Game.tsx`; already off by one for the second player before G6);
- the review detectors that assume turn `T − 1` is the loser's: `ai/src/search/review/given-away.ts` and `should-counter.ts` return nothing when the winner won on an extra turn (turn `T − 1` was also theirs), which is exactly how OP05-119 wins.
None of them changes a rule or the game; after an extra turn they are one turn off or silent. **Fix:** expose the player's turn count (for example `turn.own` on `PlayerView`, from `turnsOf`) and use it in the three places; let the two detectors find "your last turn" by walking back to the last `TurnStarted` of the loser.

### R4 (1) Ledger Q13 (OP05-030) is tested only in part
Q13 asks whether ST02-010 Basil Hawkins' "[Your Turn] If this Character battles your opponent's Character, set this card as active" still works when Rosinante trashes herself instead of the K.O.; the answer is yes. The row is `tested` with the note that ST02-010 is unscripted, and the test checks only that the replacement applies in battle. ST02-010 is rotated and nothing on the branch reads "battles", so there is no behaviour to get wrong today. **Fix:** say "partly" in the row's note, or plant Hawkins' text with `withAbilities` when a "battles" watcher exists.

### R5 (1) Nits
- `OP05-092` Saint Rosward's condition has an `exists` of your Characters next to the `none` of non-{Celestial Dragons} ones; Rosward is always one of them, so the `exists` never decides anything (OP05-084 Charlos, the same text, does without it). Harmless; the two scripts could match.
- `OP05-040` Birdcage trashes "this Stage" with `{ from: 'stage', owner: 'you' }`, not `self`; the same card while a player has one Stage.
- The optional-cost exemption (`mayPlayFromHand`) does not check that the play picks 1; "You may play 1 [X]" with an `upTo: 2` play would pass. Only OP05-111 uses it.
- `m6b-wave-op05.md` "Results" points at "the gate figures in the commit and STATUS" rather than stating them.

## G6, the extra turn, place by place

| Place | Before G6 | Now | Verdict |
| --- | --- | --- | --- |
| Turn hand-off (`endPass`) | `other(p)` | first owed player, else `other(p)`; `turns[next]++`; `current` | right on the controller's turn; R1 off-turn |
| Once Per Turn | cleared at `endPass` | same | right (probe: Luffy's add-DON!! in both turns) |
| Refresh, Draw, DON!! Phases | `turn === 1` skips the draw, 1 DON!! | same; the extra turn is never turn 1 | right (author test and probe: 1 card, 2 DON!!) |
| First-turn attack ban (`firstTurnOf`) | `turn <= 2` | `turnsOf(active) <= 1` | right; identical without `extra` |
| `turnIndex` | parity | `turnsOf` | right (wave test) |
| "this turn", "battle", End Phase | turn number | same | right |
| "until the end of your opponent's next turn" | `after` + whose turn | same | right: lasts through the extra turn and the opponent's next (wave and author tests) |
| "until the end of your next turn" | turn + 1 or + 2 | `untilEndOfPlayersNextTurn` by player | right both ways: ends with the controller's extra turn; one made by the other player on the Luffy turn lasts past the extra turn to their own (probe) |
| "until the start of your next turn", "afterRefresh" | by player | same | right: Issho's restriction by the Luffy player ends at the extra turn; OP05-094's skip follows the target's owner |
| Delayed "end of this turn" / "start of opponent's next Main" | turn number / `controller !== active` | same | right |
| `played`, `hist`, `playedThisTurn` | turn number | same | right (the number still increases by one per turn) |
| Deck-out and game end | rule processing | same | right (no turn-count rule) |
| Views (`project`, `queries.turn`) | none | `extra` while under way | right; `owed` is not shown, the grant is a public event (`ExtraTurnGranted`) |
| Hash, skeleton, determinize | none | `extra` in summary and skeleton, absent until granted | right; old records and goldens unchanged (version-only re-record) |
| Scenarios (`scenarioOf`, `setup.ts` parity check) | parity | `NotExpressible('extra-turn')` | right; `from-flag.ts` falls back to an earlier expressible state |
| Replay and save | records | records | right (random-game replay hash, author full game) |
| App banner and log | none | "(extra turn)", "· extra turn", "Will take an extra turn after this one" | right |
| AI and coach | parity | parity | R3 |

OP05-119 with other OP-05 cards (probes): OP05-100 Enel is negated while Luffy is on the field, so it goes to the deck with no offer and no Life is trashed; OP05-074 Kid's DON!!-return watcher fires on the DON!! −10 cost and the game continues to the extra turn with invariants intact.

## Disagreements settled by the wave

- **OP05-087 Hakuba (g3), the engine was right.** OP03-088 Fukurou is unscripted on this branch, so its protection did not exist; the independent test now plants its text and passes, as the author's Q32 test does. Q33 (Kyros replaced) is covered by the author test. Agreed.
- **OP05-096 I Bid 500 Million!! (g4), the script changed.** The draw now closes the third mode only, following QA-OP06 Q61 on OP06-116 Reject (the same layout, "Then" on its own line, quoted inside the last bullet; review m6b-OP-06 R1). There is no OP05-096 ruling, the reading is logged with its alternative in OPEN-QUESTIONS, and the author and independent tests agree. Accepted as a reading.

## Script versus card text

109 of 109 compared; no mismatch in a cost, number, filter, owner, zone, duration, Once Per Turn, timing word or [Trigger]. Checked and right, among others:

- **Leaders.** 001 replacement on a 5000+ K.O., [DON!! x1] and [Opponent's Turn] as conditions, one answer for the whole event (Q47), declining keeps Once Per Turn (Q2); 002 trash cost, up to 3, type or printed [Trigger] read through negation (Q48), no Leader (Q3); 022 [Blocker], end-of-turn hand count; 041 hand trash for a draw, −1 cost on attack; 060 Life cost then the 0-or-3+ DON!! check at resolution; 098 Life-zero watcher after damage, after a [Trigger] (Q37 to Q40).
- **Wave cards.** 040 the permanent skip on both players' Characters under a Doflamingo Leader, the End-of-turn K.O. and Stage trash with 10 DON!! without one (Q19, Q20); 053 a draw outside the Draw Phase on your turn; 080 20 trash cards shuffled in, [Double Attack] and +10000 for the battle; 100 replacement for any leaving, negated by a Luffy on either field, [Rush] kept (Q41 to Q43); 107 only a Life-to-hand move, not a self-adding [Trigger] (Q45); 111 `may` play of [Kotori] with `ifDid` (nothing placed with no Kotori); 119 DON!! −10, the others to the deck bottom in your order, the extra turn even with no other Character.
- **Conditions and "Then".** 004 colon-less "If" spends Once Per Turn; 018, 020, 057, 059, 115 "Then" not gated by the previous step; 019 the Life check after the −4000 (Q11); 038 "you may trash ... If you do" as a `may` + `ifDid`; 047 the +1000 inside the hand condition (Q21, Q22); 058 turn player first for both the placement and the trash (Q23, Q24) and the [Trigger] the other way round; 096 see above; 099 the opponent's choice only with Life, else −2000 at once; 114 the extra +2000 on the same card.
- **Costs and boundaries.** 007 total power with a negative counted (Q8, Q9); 008 both DON!! to one card (Q10); 026 an active cost-3+ Character other than the attacker; 029 rest 1 DON!!; 032 Pica's replacement needs an active cost-3+ non-Pica Character (Q17); 062, 066, 070 DON!! on the field incl. given (Q25); 073, 075, 077, 078 DON!! −1; 082 cost paid with 5 or fewer opponent cards (Q29); 084, 092 the cost reduction lost as soon as a non-{Celestial Dragons} Character is out (Q30, Q35); 086 trash count at block time (Q31); 087 a prevented or replaced K.O. pays nothing (Q32, Q33); 091 the card just added may be played (Q34); 093 two K.O.s, the second not the first; 095 the Event counts itself (Q36); 102, 103, 114, 116 cost up to the opponent's Life.

## Ledger

`qa_op05.json` has 48 rows; 47 `tested`, Q39 `fixed`; every named test exists. The eight wave cards' rows (Q1, Q2, Q19, Q20, Q41 to Q43, Q45, Q47) are filled and point at passing tests. Q41 and Q42 point at the same test (Law's cost replaced by Enel), which covers both ("your own effect" and "the cost is then not paid"). Q13 see R4.

## Results

- `npm run typecheck`: pass. `npm run lint`: pass (eslint and prettier).
- `npm run build`: pass. Play route 207.4 KB gzipped, cap 217.0 KB (largest capped route Drill start 214.8 KB).
- OP-05 tests (author, wave, independent, `cards/test`): 241 files, 9,716 tests, all pass.
- Full `vitest run` (with the review tests): 4,310 files pass (34 skipped); 44,566 tests pass, 32 expected fails (31 before plus R1), none failing.
- Review tests: `engine/test/cards/review-op05/` 8 pass, 1 expected fail (R1); `engine/test/property/op05-games.test.ts` 3 pass (640 + 400 games at the review's counts).
