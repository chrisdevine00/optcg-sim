# M6b review: OP-02 "Paramount War" (97 scripts) and engine wave G1 to G3

**Reviewer:** independent adversarial review (subagent), runbook `docs/runbooks/new-set.md` step f. Brief: find what is wrong; no stake in the scripts. Effort went to the wave hook that touches every DON!!-giving path (G1 `donGiven`), the battle-end delayed step (G2), the six open items, the hidden-information paths and the gates.
**Build reviewed:** `cards/OP-02` at `787a7ad5` (everything in `git diff main...cards/OP-02`): 97 scripts in `cards/effects/OP-02/` (94 new; OP02-005, -013 and -068 were already on `main` and are unchanged), 4 keyword-only overrides (OP02-012, -038, -081, -108 [Blocker]) and 20 vanillas, so 121 of 121; the engine wave G1 to G3 (`docs/research/m6b-wave-op02.md`, `engine/test/cards/op02-wave/`, 18 planted tests); author tests `engine/test/cards/OP02-*` (97 files), independent tests (94 files) and `DISAGREEMENTS-OP-02-g1..g5.md` (4 disagreements in g2 and 1 in g3, all resolved); the Q&A ledger `docs/research/qa-audit/qa_op02.json` (83 rows, all `tested`); the readings (`docs/research/OP-02-scripting-g1..g5.md`, 3 new OPEN-QUESTIONS "Readings taken" rows); the 9 audit data fixes and the overrides; the Play route cap. No script or engine file was changed.

**Rule:** severity 4 = crash, hidden-information leak or wrong game result; 3 = a card does something different from its text or ruling, or the batch cannot merge as is (blocks the merge); 2 = minor, edge or test gap; 1 = nit.

**Verdict: FAIL.** One severity 3, "cannot merge as is", not in a script or the engine: R1 `npm run lint` fails (prettier, 5 override files and 1 author test). Three severity 2 (R2 the 26 group readings never reached OPEN-QUESTIONS; R3 three DISAGREEMENTS notes describe a stale registry and a misread Q&A as engine behaviour; R4 the flipped OP02-065 independent test does not pin Ivankov's "if") and three severity 1 (R5 `it.runIf` in OP02-121; R6 `typeIncludes` on "has the [X] type" in three earlier-set scripts; R7 a misplaced doc comment in `flow.ts`). The 97 scripts match their text and every official Q&A row; the wave is right and ENGINE_VERSION 0.5.23 is right to stay. No crash, leak, invariant or replay failure in 800 random OP-02 games; `leaks`, `skeleton-diff` and `projection` pass on OP-02 decks. `npm run build` passes: Play 209.7 KB gzipped, cap 217 KB.

## Method

1. Dumped the 97 scripts beside `cards/data/sets/OP-02.json` (one line per card, labels and ids stripped) and compared each clause: owners and targets, "up to" against exact, cost and power boundaries, durations, Once Per Turn, `[Your Turn]` / `[Opponent's Turn]`, "If" after a cost colon, "Then", optional costs, [Trigger]s, "a type including" against "{X} type". Read the official Q&A (`.cache/qa-audit/qa_op02.txt`, 83 rows, each card's header after its questions) against each script and the ledger; checked that every ledger row's named test exists (83 of 83).
2. Read the wave diff (`cards/src/{dsl,dsl-validate}.ts`, `engine/src/ops/index.ts` `giveDon` and `hooks`, `engine/src/effects/run.ts` `payCost` / `giveDon` / `moveDon` / `delay`, `engine/src/effects/compile.ts`, `engine/src/flow.ts` `fire`, `hooks.donGiven`, `runBattle` `end`, `fireDelayedBattle`, `fireDelayed`, `fireDonReturned`), and judged ENGINE_VERSION against the golden records and the per-game script and card-data hashes. `grep` over `engine/src` for every write to a card's `don`: four sites (the Main Phase attach, the `giveDon` cost, the `giveDon` action, `moveDon`), all four call the hook.
3. Compared every OP-02 card whose text matches a card scripted in another set: exact (OP02-029 / OP04-029, ST24-003; OP02-104 / OP04-113, OP17-107) and the same text up to names and types (OP02-031 / OP07-030, OP02-092 / OP05-021): the encodings agree. Scanned every scripted card of every set for "a type including X" against `typeIncludes` and the reverse (R6).
4. Compared the 9 audit data fixes and the 4 keyword-only overrides with Limitless (`onepiece.limitlesstcg.com/cards/OP02?display=text`; the OP-02 page is not in the official cache): the Baroque Works names (OP02-063, -064, -065, matching the 12 later prints of those names), OP02-071 power 5000 and its errata "on the field", OP02-002's errata "any of your Characters", the FILM types (OP02-028, -033, -034, -035 and the rest), and [Blocker] on OP02-012, -038, -081, -108. All agree. The name fixes also fix the name filters of OP09-056, OP14-091 and OP16-040, which already used the full names.
5. Probes as committed tests in `engine/test/cards/review-op02/probes.test.ts` (22 tests): the five [On Play] DON!! −X cards (OP02-076, -078, -079, -085, -120) with three Leaders, no target and no [SMILE] in hand; the cost paid with rested DON!! only; Mr.3 with the Ivankov Leader (the exact set of reachable hand sizes, and the `order` decision); three Main Phase attaches under Garp; the opponent's attach to its own cards (control); Mr.2 at the end of its battle and a second attack the same turn.
6. Ivankov as scenery: ran the 36 test files that use OP02-049 (directly or through a helper) three ways, with its script as is, with its condition never true (inert) and with it always true (draws 2 whatever the hand). Inert: 14 failures, every one an OP02-049, OP02-065 or EB01-022 test about Ivankov itself; always: 5 failures, all OP02-049 or EB01-022 boundary tests. No other test changes outcome, so none relies on the Leader doing nothing.
7. Random games with OP-02 forced in: new `engine/test/support/op02-decks.ts` (every Leader of the set; Garp decks run 4 each of OP02-103, -105, -115 and -121, Ivankov decks 4 each of Mr.2, Mr.3, OP02-051 and -069, Magellan decks 4 each of OP02-076, -085, -089 and -090, Zephyr decks 4 each of OP02-078, -079 and -082, Newgate decks 4 each of OP02-018, -022 and -024, Smoker decks 4 each of OP02-096, -112 and -117) and the committed `engine/test/property/op02-games.test.ts` (games.ts: invariants after every action, replay hash, listed actions reduce, unlisted throw). The review ran 800 games: 154,077 actions, 643 won on damage, 157 decked out, none capped. Temporary wrappers (deleted) mocked `standardDecksFor` and `extraDecksFor` to OP-02 decks and ran `leaks`, `skeleton-diff` and `projection` unchanged with `ENGINE_GAMES=2000`: 12 of 12 pass. (Mocking `metaDecks` too is not meaningful: the meta-mode tests pick the Rocks and Kaido lists by Leader and pin one position by index.)
8. `npm run typecheck`, `npm run lint`, `npm run build`; the full `vitest run` at the head (see Results).

## Findings

### R1 (3) `npm run lint` fails: 6 files are not formatted

- `eslint .` passes; `prettier --check .` reports `cards/overrides/OP02-038.json`, `-040.json`, `-041.json`, `-050.json`, `-065.json` and `engine/test/cards/OP02-069.test.ts`.
- The batch cannot merge as is (CI runs lint).
- **Fix:** `npx prettier --write` on the six files, re-run `npm run lint`.

### R2 (2) The 26 group readings are not in OPEN-QUESTIONS "Readings taken"

- `docs/OPEN-QUESTIONS.md` gains only the wave's 3 rows (OP02-002, -064, -071). The "Readings taken (for OPEN-QUESTIONS)" tables of `OP-02-scripting-g1..g5.md` hold 26 more (g1 7, g2 4, g3 7, g4 3, g5 5: OP02-001, -004, -018, -025, -026, -072, -093; -023, -024, -027, -030; -051, -052, -056/-057, -061, -066, -070, -074; -085, -094, -095; -101/-102/-113, -101, -114, -118, -120). OP-03 carried 33 rows across. Each reading was checked here and is sound (the "cost read at resolution" of OP02-061 and -101 follows M6b-Q12; "either player's Character" for the cost-0 checks of OP02-093, -095, -101, -102, -113 matches the text "there is a Character"); only the record is missing.
- **Fix:** copy the 26 rows into OPEN-QUESTIONS "Readings taken".

### R3 (2) Three DISAGREEMENTS notes describe a stale registry and a misread Q&A as engine behaviour

- **g5, "the [On Play] DON!! −1 abilities of OP02-076, -078, -079 and -085 never asked for the DON!! cost":** g4's note records why: when the blind tests ran, `cards/effects/OP-02/index.ts` and `registry.ts` did not list the group 4 scripts. At the head the registry is current (`npm run cards:effects-index` changes nothing) and the probe sees the cost asked, "yes" legal, every time it can be paid, with no target, with no [SMILE] in hand, with rested DON!! only, under three Leaders (the item below).
- **g2, "the Leader OP02-001 Edward.Newgate [End of Your Turn] add-Life effect did not fire":** the same cause (group 1 unlisted at the time); `OP02-001.test.ts` (Q1) and the full run show it fires.
- **g5, "the Q&A for OP02-064 mentions an [End of Your Turn] effect" and "OP02-071 ... has no [Activate: Main]":** a misread of the PDF layout, where a card's header follows its questions. The [End of Your Turn] question (Q46) sits between the OP02-064 and OP02-065 headers, so it is Mr.3's; the "[Activate: Main] number correct" question (Q59) is OP02-082 Byrnndi World's (+792000). The ledger already attributes both right.
- Left as they are, the notes tell a later reader the engine skips payable costs and fails to fire Newgate.
- **Fix:** add a "Resolved" line to `DISAGREEMENTS-OP-02-g2.md` and `-g5.md` with these causes (and to g4 that the registry is now current).

### R4 (2) The flipped OP02-065 independent test does not pin Ivankov's "if"

- `engine/test/independent/cards/OP02-065.test.ts` "Q&A: with the Leader [Emporio.Ivankov] it can be resolved first so the Leader then draws 2" asserts only that hand size 2 is reachable. The flip from `it.fails` is honest (item 4 below), but the assertion also holds if Ivankov drew 2 whatever the hand: with the Leader's condition forced true, the test still passes.
- **Fix:** assert the whole set, as the probe does: from a 1-card hand the reachable sizes are exactly 0, 1 and 2 (never 3).

### R5 (1) `it.runIf(SCRIPTED_ID_LIST.includes('OP03-091'))` in `OP02-121.test.ts`

- OP03-091 is scripted on `main`, so the condition is always true; if the registry ever lost the card the QA-OP03 Q37 test would skip silently instead of failing.
- **Fix:** a plain `it`. (OP03-091's own Q37 test still plants a −5 stand-in; with the real Kuzan tested here it can stay.)

### R6 (1) `typeIncludes` on "has the [X] type" in three earlier-set scripts

- EB02-052 ("If your Leader has the "Sky Island" type"), OP07-029 ("has the [Supernovas] type") and OP09-078 ("has the "Straw Hat Crew" type") use `typeIncludes`; their text names an exact type. No game differs today: no type contains "Sky Island" or "Supernovas", and the only type containing "Straw Hat Crew" ({Fake Straw Hat Crew}) is on one Character, EB02-005, never a Leader. The scan found no "a type including" script with an exact `type` in any set.
- **Fix:** `type` in the three scripts with the next edit to those sets.

### R7 (1) A doc comment sits on the wrong function in `flow.ts`

- `fireDelayedBattle` was inserted between `fireDelayedMain` and its JSDoc ("At the start of your opponent's next Main Phase" ... PRB02 Q&A), so two JSDoc blocks are stacked above `fireDelayedBattle` and `fireDelayedMain` has none.
- **Fix:** move `fireDelayedBattle` and its comment above the D8 comment.

## The six items

| Item | Verdict |
| --- | --- |
| "a type including" against "{X} type" (OP02-022, -024 fixed by the lead) | **Right in every OP-02 script.** "Including": OP02-008, -009, -013, -018, -019, -021, -022, -024 use `typeIncludes` (on the Leader or the card); "{X} type", "[X] type" and "has the [X] type": OP02-025, -030, -032, -036, -037, -040, -041, -044, -048, -051, -057, -058, -066, -073, -078, -083, -086, -087, -092 use the exact `type`. Across every set, no "including" script uses `type`; three exact-wording scripts use `typeIncludes` with no visible effect (R6) |
| [On Play] DON!! −X of OP02-076, -078, -079, -085 | **Offered whenever it can be paid.** `payable` counts every DON!! on the field (rested ones too, so the play's own DON!! pay it) and nothing else; the effect's legality is not consulted ("up to 1" is always legal). The probe asks the cost with no opposing target, no [SMILE] in hand, only rested DON!!, and with ST04-001, OP17-058 and OP02-071 as Leader, for the four cards and OP02-120 Uta. The blind tester's "never offered" was the stale registry (R3) |
| Q&A for OP02-064 ([End of Your Turn]) and OP02-071 ([Activate: Main]) | **Our data is right; the Q&A was misattributed by the reader** (header after its questions): Q46 is OP02-065 Mr.3's [End of Your Turn], Q59 is OP02-082's [Activate: Main]. OP02-064's text and OP02-071's errata text match Limitless and the official list read by the wave. Both scripts are right: OP02-064 Q43 to Q45 and R12; OP02-071 Q57, Q58, [Your Turn], Once Per Turn. Ledger rows correct (R3 for the note) |
| OP02-065 Mr.3 independent `it.fails` flipped to `it` | **Honest.** With Ivankov inert the test fails (it was an `it.fails` for that reason); with the real script it passes because the engine offers the `order` decision for the two [End of Your Turn] effects. Unchanged code, changed scenery, as the ledger agent said. It is weak (R4) |
| OP02-049 Ivankov as inert scenery | **No test relies on it doing nothing.** Of the 36 files that use it, only OP12-119 needed the Leader stripped (it would deck out); EB01-022's three tests moved from a planted Ivankov to the real one. Inert and always-on runs change no other test's outcome (method 6) |
| `it.runIf(SCRIPTED_ID_LIST.includes('OP03-091'))` in OP02-121 | **Make it a plain `it`** (R5) |

## The wave

| Gap | What | Verdict |
| --- | --- | --- |
| G1 `donGiven` | `hooks.donGiven(d, target, n)` at the four places a DON!! lands on a card; `fire` once per DON!! card; a watcher matches when its `to` pool, read for the watcher, holds the card; [Your Turn] read at the event (`atEvent`) | **Right.** QA-OP02 Q2 (current cost), Q3 (two at once fire twice); the opponent's G20 give to your Character fires yours, your attach to the opponent's cards does not (probe). Probe: three attaches give three −1. `fire` with no watcher sets nothing: `nextMod` is taken only on a match and `pending` is written only when something was added |
| G2 `endOfThisBattle` | A `delay` with `at: 'endOfThisBattle'` registers only with a battle in progress; at the `end` step every such entry joins `pending` as one batch, before the end-of-battle fire; the end-of-turn fire takes only entries with no `at` | **Right.** Q43 (a new card is not moved), Q45 (the target removed: the battle still ends and Mr.2 goes); the validator allows it only in [When Attacking], [On Your Opponent's Attack], [On Block] or [Counter]. Probe: runs once; a second attack the same turn finds no entry. Nit R7 |
| G3 `donReturned` owner `any` | `fireDonReturned` matches every returner for `any` | **Right.** Q57, Q58; `you` still ignores the opponent's return |

**ENGINE_VERSION 0.5.23 unchanged: agreed.** G1 adds a hook to every DON!!-giving path, but the hook only calls `fire`, whose match needs `w.event === 'donGiven'`, a timing no card on `main` has; with no match `fire` changes nothing (no `nextMod`, no `pending`). G2's `fireDelayedBattle` returns at once with no `endOfThisBattle` entry and `exec`'s new branch needs that `at`; `compile.ts` now copies any `at` other than `endOfThisTurn`, and every `delayed` step in the repository names its `at`, so existing scripts compile to the same instructions. G3 is read only for `owner: 'any'`, which only OP02-071 has. OP02-005, -013 and -068, the three OP-02 scripts on `main`, are unchanged; a record holding a newly scripted OP-02 card carries a different per-game scripts hash, and one holding a card the 9 fixes changed a different card-data hash, so neither is replayed live. The goldens and the QA tests pass at the head.

## Script versus card text

97 of 97 compared; no mismatch in a cost, number, filter, owner, zone, duration, Once Per Turn, timing word or [Trigger]. Checked and right, among others:

- **Leaders.** 001 the [End of Your Turn] add is mandatory (Q1); 002 G1; 025 the next {Land of Wano} cost-3+ play, with 1 or fewer Characters; 026 "no base effect", Once Per Turn, 3 or fewer Characters at resolution; 049 the hand read as it resolves (Q32, Q33); 071 G3; 072 DON!! −4, then +1000 on itself; 093 [DON!! x1] [Activate: Main] Once Per Turn, then the cost-0 check on either player's Characters.
- **Costs and optionality.** Event costs: 066, 068, 118 `costOptional` ("you may"); 089 and 090 DON!! −1 (an Event's DON!! −X is declinable in the engine, M4a-08). Auto costs: 018, 032, 036, 056, 062, 064, 065, 076, 078, 079, 085, 098, 099, 120, 075's [Trigger]. [Activate: Main] costs: 010, 015, 030, 035, 048, 070, 082, 092, 112.
- **Choices and owners.** 062, 064, 067, 068's [Trigger], 069's [Trigger]: either player's Character (Q44 and the rest); 085 the opponent chooses its DON!!, given ones included (Q60, Q61); 089 "up to a total of 2" Leader or Characters, not one twice (Q62 to Q64); 045's [Trigger] Leader or cost-5-or-less Character (M6b-Q48).
- **Conditions.** 027 no active DON!! and none given (Q27); 031 and 042's `alsoNamed` Oden; 050 and 061 hand size; 100 [Fullbody], 111 [Jango] on the field; 114 [Opponent's Turn]; 121 [Your Turn] −5 permanent.
- **"So that you have".** 051 draws up to 3 and then plays; 069 draws to 2 counted after the Event has left the hand (Q52), never trashes (Q53).
- **Timing.** 064 G2; 085 [Opponent's Turn] on the K.O.; 094 the K.O. in battle, [DON!! x1] read at the event; 110 [On Block] restriction this turn (Q74, Q75).

## Ledger

`qa_op02.json` has 83 rows, all `tested`, numbered 1 to 83. Every named test exists and passes. The attribution follows the PDF layout (header after its questions): Q46 is OP02-065's and Q59 OP02-082's, as R3 explains.

## Results

- `npm run typecheck`: pass. `npm run lint`: **fail** (R1; eslint passes, prettier fails on 6 files).
- `npm run build`: pass. Play route 209.7 KB gzipped, cap 217.0 KB.
- Full `vitest run` at the head (before the review files): 5,279 files, 5,245 pass, 34 skipped; 53,520 tests pass, 32 expected fails, 20 skipped, 164 todo; **none fail**.
- Review tests: `engine/test/cards/review-op02/probes.test.ts` 22 pass; `engine/test/property/op02-games.test.ts` 2 pass (800 games at the review's count, 40 by default). Temporary `leaks`, `skeleton-diff` and `projection` wrappers on OP-02 decks at `ENGINE_GAMES=2000`: 12 of 12 pass (deleted).

## Fix round

- **R1** fixed by the lead in `663c41d6` (prettier on the six files).
- **R2** the 26 group readings (g1 7, g2 4, g3 7, g4 3, g5 5) are copied into `docs/OPEN-QUESTIONS.md` "Readings taken (every-card project)", under the OP-02 rows, in the same layout.
- **R3** a "Resolved (fix round)" section in `DISAGREEMENTS-OP-02-g2.md`, `-g4.md` and `-g5.md` (stale registry for the Newgate and DON!! -1 notes; the Q&A header misread for OP02-064 and OP02-071).
- **R4** the OP02-065 independent test now asserts the whole reachable set from a 1-card hand: exactly 0, 1 and 2. Test only.
- **R5** `OP02-121.test.ts`: `it.runIf(...)` is a plain `it`; the `SCRIPTED_ID_LIST` import is dropped.
- **R6** `EB02-052`, `OP07-029` and `OP09-078` use the exact `type`; their author and independent tests pass unchanged.
- **R7** `fireDelayedBattle` and its comment moved above the D8 comment, which now sits on `fireDelayedMain`.
