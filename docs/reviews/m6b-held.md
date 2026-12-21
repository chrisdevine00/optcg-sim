# M6b review: the 16 held cards and the held engine wave (held-G1 to held-G4)

**Reviewer:** independent adversarial review (subagent), runbook `docs/runbooks/new-set.md` step f. Brief: find what is wrong; no stake in the scripts. Effort went to the four Leaders and their engine wave (each changes a rule that every game passes through: the Damage Step, the DON!! Phase, rule processing and `endPass`, the [On Play] fire), replay safety with ENGINE_VERSION left at 0.5.23, hidden information in the new state fields, the app while a delayed deck-out is pending, and the gates.
**Build reviewed:** `cards/held` at `27edc100` (everything in `git diff main...cards/held`, 133 files; the review started at `85db1790` and fast-forwarded to `27edc100`, "readings check fails loudly", when the branch moved): the scripts of OP13-079, OP14-103, OP13-084, OP14-094, PRB02-017, EB03-034, EB04-048, EB05-031, OP10-010, OP11-031, ST15-005, OP09-081, OP13-003, OP12-020, OP15-022 and the keyword-only OP10-064; their overrides; the audit `docs/research/m6b-audit/held.md`, the notes `held-scripting-gA.md`, `-gB.md`, the wave `docs/research/m6b-wave-held.md` and its two DECISIONS entries of 2026-12-21; the engine (`History.battled`, `State.deckOutDue`, `hash.ts`, `determinize.ts`, `scenario-of.ts`, `flow.ts` `don` / `endPass` / `runPlay` / `damage`, `ops` `ruleProcessing` / `deckOutAtTurnEnd`, `eval.ts` `onPlayNegated`, `run.ts`), `ai/src/search/heuristic.ts`, the app log words; author, wave and independent tests (`DISAGREEMENTS-held-gA.md`, `-gB.md`), the five stand-in test edits, the ledgers, the readings. No script or engine file was changed by the review.

**Rule:** severity 4 = crash, hidden-information leak or wrong game result; 3 = a card does something different from its text or ruling, or the batch cannot merge as is (blocks the push); 2 = minor, edge or test gap; 1 = nit.

**Verdict: FAIL.** One severity 3: H1, `recordBattle` writes `History.battled` in every game that tracks history, not only in games holding OP12-020, so games with OP15-002 Lucy, ST33-004 Borsalino or OP16-100 hash differently from `main` with ENGINE_VERSION unchanged, and their saved records stop replaying (the wave note and DECISIONS say the field is "absent in every other game"). One severity 2 (H2: the game screen never says a loss is due) and one severity 1 (H3). Every script matches its text and every official Q&A row; both DISAGREEMENTS are settled correctly; no hidden-information leak. No crash, invariant or replay failure in 300 random games on the five Leaders. Typecheck, Prettier and ESLint pass on every changed file; `npm run build` passes, Play 211.3 KB gzipped, cap 217 KB.

## Method

1. Read every script beside `cards/data` and its override (labels aside): owners, targets, "up to" against exact, cost and power boundaries, durations, Once Per Turn, costs against effect `if`s, timings, exact types against "type includes".
2. Read the engine diff line by line: `history.ts` `recordBattle` and `tracksHistory`, `hash.ts` `summary` (`hist.battled` through `canon`, `deckOutDue`), `determinize.ts` `skeletonOf`, `scenario-of.ts`, `flow.ts` `runTurn` `don` and `endPass`, `runPlay` `place`, `runBattle` `damage`, `ops/index.ts` `ruleProcessing` and `deckOutAtTurnEnd`, `eval.ts` `onPlayNegated` and `battledThisTurn`, `run.ts` `restrict` and `activate onPlay`; every `'onPlay'` fire site in `engine/src` (one, `runPlay`, plus the Q19 activation); `record.ts` (`ENGINE_VERSION`, snapshots and `final` store `summaryHash`; `verifyReplay` compares them), the app's `store/staleness.ts`.
3. Hidden information: `History.battled` holds field cards only, `deckOutDue` a turn number per player; both follow from public events (a battle, an empty deck). `skeletonOf` carries both, the projection neither.
4. App: searched `app/src` for any reading of an empty deck or a deck-out besides `view.result` (none; `resultReason` only).
5. AI: `heuristic.ts` reads `queries.result` first and returns for a finished game, so the due-loss score never overrides a win already reached; `ai/test/held-deck-out-due.test.ts`.
6. Q&A: QA-OP12 Q22 to Q25 (`.cache/qa-audit/qa_op12.txt`), QA-OP13 Q25 to Q28 (`qa_op13.txt`), QA-OP09 Q19 to Q24 against their tests; every new ledger row's cited test exists (`engine/test/qa-ledger.test.ts` passes).
7. Readings: `node scripts/check-readings.mjs --set held`; each held row of OPEN-QUESTIONS "Readings taken" against its script.
8. Probes (committed, `engine/test/cards/review-held/history-battled-probes.test.ts`, 4 tests, H1).
9. Random games: new `engine/test/support/held-decks.ts` (Leaders OP09-081, OP13-003, OP12-020, OP15-022, OP13-079 on both seats; pools are the scripted cards of every set in the Leader's colours, Imu without Events of cost 2 or more; each deck carries the held cards four times, Imu its two {Mary Geoise} Stages) and `engine/test/property/held-games.test.ts`, run at `HELD_GAMES=300`.
10. `npm run typecheck`; `npx prettier --check` (TS, JSON and MD) and `npx eslint` on every changed file, `xargs -n 40`; the 42 changed test files, `qa-ledger.test.ts`, `cards/test`, `app/test`, `ai/test`; `npm run build`.

## Findings

### H1 (3) `History.battled` is written in games that hold no `battledThisTurn` reader: old records stop replaying

- `recordBattle` (history.ts) returns early only when `tracksHistory(d.s)` is false. `tracksHistory` is true for any game whose defs mention `koedThisTurn`, `eventsActivatedThisTurn`, `handTrashedThisTurn` or `battledThisTurn`. Three cards on `main` read the first three: OP15-002 Lucy (a Leader), ST33-004 Borsalino (in `docs/research/meta-lists.json`) and OP16-100. In any game holding one of them, the first battle that reaches the Damage Step with a Character now adds `hist.battled`.
- `hash.ts` puts `hist` in the summary, so the same actions give a different `summaryHash` on this branch than on `main`. `scriptsVersionOf` for those games is unchanged (their cards' scripts did not change) and ENGINE_VERSION is unchanged, so a record saved on `main` counts as replayable and then fails `verifyReplay` at its first snapshot after such a battle: the app opens it read-only (`store/staleness.ts`). The goldens pass only because none holds these three cards.
- The wave note ("`History.battled` ... absent in every other game"; "`tracksHistory` adds the key, so only a game holding the card keeps it") and DECISIONS 2026-12-21 ("kept only when a card reads it"; Versions: "no recorded game changes") say the opposite.
- Evidence: `history-battled-probes.test.ts`: with ST33-004 in hand and a battle with a Character, `hist.battled` is set (the `it.fails` "records no battled list" fails as expected), and stripping it changes `summaryHash`; the control game with no history reader records nothing.
- **Fix:** record `battled` only when a card in the game reads `battledThisTurn` (its own memoised check, for example `text.includes('"battledThisTurn"')` over the defs), then turn the probe's `it.fails` into `it`. Bumping ENGINE_VERSION would also make it safe but would retire every saved record for a field nobody reads.

### H2 (2) The game screen never says a loss is due (OP15-022)

- The app reads only `view.result` for the end of a game, so a pending `deckOutDue` is correctly not read as lost: play goes on, the deck shows 0 and the end comes at `endPass`. Nothing in the projection or the board tells either player that a loss is due at the end of the turn, and the loss then reads "Your deck ran out (CR 9-2-1-2)", which is the rule Brook's Leader replaces.
- **Fix:** carry `queries.deckOutDue` into the view and show a line ("Brook: you lose at the end of this turn"); give `resultReason` words for the delayed loss (or a distinct reason).

### H3 (1) `flow.ts` adds a second `donOnField`

- `runTurn` counts the DON!! on the field with a new local `donOnField(d, p)`; `eval.ts` already exports `donOnField(s, p)` (cost area plus given), which OP13-003's own "9 or less" condition reads. The two agree today; one helper keeps them so.
- **Fix:** import `donOnField` from `effects/eval.ts` and drop the local copy.

## The four Leaders and Imu

| Leader | Verdict |
| --- | --- |
| OP09-081 Teach | Right: permanent `onPlayNegated` on `you`; the [Activate: Main] (no Once Per Turn, as printed) trash 1 from hand, opponent negated until the end of their next turn (Q20, Q21); [When Attacking] unaffected (Q22); printed-timing filters still see the [On Play] (Q23, Q24, PRB01 Q6); a [Trigger] "activate this card's [On Play]" does nothing (Q19). A negated Teach negates nothing (`liveSources`) |
| OP13-003 Roger | Right: DON!! on the field counted before placing (Q4: nothing on the first player's first turn, nor the second player's), one placed DON!! given to the Leader through `giveDon` (watchers fire), none when none placed or the Leader is negated; "9 or less" −2000 counts given DON!! |
| OP12-020 Zoro | Right: [DON!! x3], Once Per Turn, an activation condition, as QA-OP12 Q23 and Q25 answer "can I use / activate" with "No"; the Then is inside the If; recorded at the Damage Step, before the power comparison (Q25); a blocker Character counts (Q22), a blocking Leader does not (Q23); "base cost of 7 or less" Characters only. Excluded from the readings check as ruled: agreed |
| OP15-022 Brook | Right: a deck-out at rule processing with the Leader not negated is due at the end of that turn, the opponent's included; cards added back do not save it; negated then (OP10-098) loses at once; a win first stands; both due is `bothLost`. The [Activate: Main] trashes 4 then checks 0. App: H2 |
| OP13-079 Imu | Right: `deckRestriction` Events of printed cost 2 or more, the same entry in `DECK_RULES`; start of game after choosing first, before the opening hand, up to 1 {Mary Geoise} Stage from the deck, then a shuffle (Q25); Q26 (first player first) against CR 5-2-1-5-1 (the chooser first) is the known RL-30 conflict, kept as an `it.fails` for the owner: agreed; Q28 any hand card. `optional-cost.ts` accepts "at the start of the game" in the rules sentence as the printed window: right |

## The engine

| Change | Verdict |
| --- | --- |
| G1 `battledThisTurn` | Right for OP12-020; writes in too many games (H1) |
| G2 `donPhaseToLeader` | Right. No state change in a game without the clause; no id drawn. Nit H3 |
| G3 `deckOutAtEndOfTurn` | Right. `deckOutDue` absent until set; the game ends at the end of the turn it names, so it never carries over; `scenarioOf` refuses it, `skeletonOf` and the hash carry it |
| G4 `onPlayNegated` | Right. The only [On Play] fire site and the Q19 activation both read it; a timed modifier on the player's Leader or a live permanent of either side |
| AI (`heuristic.ts`) | Right. A finished game returns before the due-loss term; the other terms stay |
| Hidden information | No leak: both new fields hold public facts; the projection shows neither (H2) |
| ENGINE_VERSION 0.5.23 | Safe for G2 to G4 (only games holding the four Leaders, whose scripts hash changes); not for G1 (H1) |

## Script versus card text

16 of 16 compared; no mismatch in a cost, number, filter, owner, zone, duration, Once Per Turn, timing word or [Trigger]. Checked among others: OP14-103 the optional Life-to-hand cost then "up to 1" to the Life top; OP13-084 both conditions continuous, base power 7000 on [Your Turn] (Q30); OP14-094 either side's Character, cost 0 or 8+; PRB02-017 one choice of up to 1 among a rested Leader and non-Luffy Characters (Q10), the [Trigger] K.O. cost 4 or less; EB03-034 mandatory placement, "up to 1" DON!!, the [On K.O.] DON!! −1; EB04-048 floor per 5, "type includes CP", +2 cost; EB05-031 cost 4 (override), DON!! −1 paid whatever the Leader, base power 8000; OP10-010 current power, counts itself (Q5); OP11-031 exact types, timed [Rush: Character]; ST15-005 the −2000 instead, Once Per Turn; OP10-064 [Blocker] only. The overrides' data fixes (names, types, attribute, counter, signs) agree with the official list where cached.

## Independent tests and stand-in edits

- `DISAGREEMENTS-held-gA.md` (Imu Q26): the RL-30 conflict, recorded for the owner; agreed. `DISAGREEMENTS-held-gB.md` (Zoro's Then): settled by DECISIONS M4b-5 and Q25; agreed.
- OP13-064, OP13-075, OP17-034 strip OP13-003's "9 or less: −2000" because the tests read their card's power only; OP18-080's Teach test becomes a plain `it`, `qa_prb01.test.ts` a comment; `app/test/setup-copy.test.ts` builds its unscripted card under a new id. None hides a regression.

## Ledgers and readings

- `qa_op09.json`, `qa_op10.json`, `qa_op12.json`, `qa_op13.json`, `qa_prb02.json`: every new row's test exists and tests what the row rules (QA-OP09 Q19 to Q24, QA-OP10 Q5, QA-OP12 Q22 to Q25, QA-OP13 Q4, Q25 to Q28, Q30, QA-PRB02 Q10).
- `node scripts/check-readings.mjs --set held`: 11 rows, table 11 / audit 10 / wave 0, **missing 0**, OP12-020 excluded as ruled. Each held row was read against its script and is defensible.

## Results

- `npm run typecheck`: pass. `npx prettier --check` and `npx eslint` on the 133 changed files: pass.
- `npm run build`: pass. **Play route 211.3 KB gzipped**, cap 217.0 KB.
- The 42 changed test files, `qa-ledger.test.ts`, `cards/test`, `app/test`, `ai/test` (at `85db1790`): 245 files, 13,454 tests pass, 30 expected fails, 20 skipped, 0 fail. `cards/test/check-readings.test.ts` (added in `27edc100`): 7 pass.
- Random games: `HELD_GAMES=300` (PROPERTY_SEED default): 300 games, 53,232 actions, 239 won on damage, 61 decked out, none capped; invariants, replay hash, 96,890 listed actions reduced and 416,706 unlisted actions threw: **pass**.
- Review tests: `history-battled-probes.test.ts` 3 pass, 1 expected fail (H1); `held-games.test.ts` 2 pass (40 games by default).

## Fix round

Branch `fix/held` from `cards/held` at `57017870`.

- **H1 fixed.** `history.ts` gains `tracksBattles(s)`, its own memoised check (a card's abilities mention `"battledThisTurn"`), built on the same per-defs `WeakMap` scan as `tracksHistory` (now a shared `anyDefReads`); `recordBattle` asks it instead of `tracksHistory`. A game whose only history readers are OP15-002, ST33-004 or OP16-100 records no `battled` list, so its state and `summaryHash` are what they were on `main` and ENGINE_VERSION 0.5.23 stays safe. The probe's `it.fails` is a plain `it` and fails on the reviewed code (checked by restoring the old `history.ts`: 1 fail); its hash test now uses an OP12-020 Leader, which still records the list. The wave note and DECISIONS 2026-12-21 (Decision and Versions) are reworded.
- **H2 fixed.** `queries.ts` exports `deckOutDueOf(s)` (the query uses it); the projection carries `deckOutDue` (absent when none is due) and the session's public view keeps it (public: an empty deck and the Leader). The board draws a due player's deck as it draws 0 Life: the warning slot and plate, "⚠ 0 Deck · loses at end of turn", accessible name "… deck, 0 cards, loses at the end of this turn (OP15-022)". The loss at `endPass` has its own reason, `deck out at end of turn` (an immediate deck-out, Brook negated included, keeps `deck out`); `resultReason` says "Your deck ran out, and the loss came at the end of the turn (OP15-022)." Six engine assertions of the delayed loss's reason move to the new string. New `app/test/deck-out-due.test.ts` (4 tests).
- **H3 fixed.** `flow.ts` imports `donOnField` from `effects/eval.ts`; the local copy is gone.
- Seen, not changed: `resultReason` has no words for OP03-040's `deck out (rule)` win and falls through to "Leader was hit at 0 Life".

Results: `npm run typecheck` pass; Prettier and ESLint on the 14 changed files pass. `engine/test/golden`, `engine/test/records` 34 pass. Held tests (held-wave, review-held, the four Leaders' author and independent tests, `held-games.test.ts`, RL-26, `qa-ledger.test.ts`): 16 files, 157 pass, 4 todo. `app/test` and `ai/test`: 179 files, 2,129 pass, 29 expected fail, 20 skipped, 0 fail. `npm run build` pass, **Play route 211.6 KB gzipped**, cap 217.0 KB.

## Re-audit of the card data (lead, 2026-12-21)

The held audit (`d31df77d`) was written by an agent that wrote files around a hook. At the owner's request a fresh agent re-read all 16 cards' data by hand against the official card list and Limitless, without seeing `d31df77d`. Its reading matched the card data on `cards/held` field for field: every fix of `d31df77d` (OP10-010 name, OP10-064 and OP11-031 and EB03-034 types, OP13-084 second ability, OP14-094 attribute, PRB02-017 [On Play], EB04-048 +2 cost, EB05-031 cost 4, ST15-005 counter and −2000) and no other change; OP09-081, OP12-020, OP13-079, OP15-022 needed none. One difference in form: OP13-003's minus-sign fix became a text patch (`ec88c8b5`, same text). The audit notes (engine needs, readings) were not re-done (the re-auditor was blocked by the hook before writing); they stand as written, and this review checked all 16 scripts against their text and Q&A independently.
