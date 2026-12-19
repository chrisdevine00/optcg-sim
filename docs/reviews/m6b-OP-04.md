# M6b review: OP-04 "Kingdoms of Intrigue" (105 scripts) and engine wave G1 to G4

**Reviewer:** independent adversarial review (subagent), runbook `docs/runbooks/new-set.md` step f. Brief: find what is wrong; no stake in the scripts. Effort went to the four wave primitives, the colon and "If" readings, the data fixes and the gates.
**Build reviewed:** `cards/OP-04` at `80628662` (everything in `git diff main...cards/OP-04`; the branch contains `main` at `9d99ef4f`): 105 scripts in `cards/effects/OP-04/` (101 new; OP04-016, -077, -083 and -096 were already on `main` and are unchanged), the engine wave G1 to G4 (`docs/research/m6b-wave-op04.md`, `engine/test/cards/op04-wave/`, 18 planted tests), author tests `engine/test/cards/OP04-*` (110 files, 553 tests), independent tests (103 files, 950 tests) and `DISAGREEMENTS-OP-04-g1..g5.md` (0 disagreements), the Q&A ledger `docs/research/qa-audit/qa_op04.json` (62 rows), the readings (`docs/research/OP-04-scripting-g*.md`, 36 OPEN-QUESTIONS rows), 111 verified overrides, the audit's seven data fixes, and the Play route cap. No script or engine file was changed.

**Rule:** severity 4 = crash, hidden-information leak or wrong game result; 3 = a card does something different from its text or ruling, or the batch cannot merge as is (blocks the merge); 2 = minor, edge or test gap; 1 = nit.

**Verdict: FAIL.** Three severity 3, all "cannot merge as is", none in a script or the engine: R1 `npm run lint` fails (prettier, 10 independent test files); R2 the committed coverage report is stale, so `cards/test/measure.test.ts` fails (it also lost `main`'s block 2 promo coverage in a merge); R3 OP06-088's test used OP04-039 Rebecca as a plain Leader and attacks with her, which her new script rightly forbids. Three severity 2 (R4 OP04-024 Sugar's Leader check is encoded against the colon-less "If" decision; R5 the four wave cards have no independent tests; R6 the OP-04 name fix stops at OP-04, the same truncated Baroque Works names are in OP-01, OP-02 and P) and one severity 1 (R7 nits). The 105 scripts match their text and every official Q&A row; the wave is right and ENGINE_VERSION 0.5.23 is right to stay. No crash, leak, skeleton or projection failure with OP-04 decks; no invariant or replay failure in 800 random OP-04 games. `npm run build` passes: Play 208.9 KB gzipped, cap 217 KB.

## Method

1. Dumped the 105 scripts beside `cards/data/sets/OP-04.json` (one line per ability) and compared each clause: owners and targets, "up to" against exact, cost and power boundaries, base against current values, durations, Once Per Turn, `[Your Turn]` / `[Opponent's Turn]`, colon-less "If" against an "If" after a cost colon, "Then" against "If you do", optional costs, [Trigger]s, choose-one modes. Read the official Q&A (`.cache/qa-audit/qa_op04.txt`, 62 rows, each card's header after its questions) against each script and the ledger; checked that every ledger row's test exists (62 of 62).
2. Read the wave diff (`cards/src/{dsl,dsl-validate}.ts`, `engine/src/flow.ts` `runBattle` / `fireBattleEnded` / `runKo` / `fire`, `engine/src/effects/eval.ts`), and judged ENGINE_VERSION against the golden records, the per-game scripts and card-data hashes (`engine/src/record.ts`) and the scripts already on `main`.
3. Compared every OP-04 card whose text shares most of its wording with a card scripted in another set (a 4-gram overlap of 0.75 or more; 61 OP-04 cards, among them OP04-010/OP13-074, -027/OP14-023, -029/ST24-003, -033/ST24-005, -044/P-043, -052/OP16-049, -061/OP07-074, -101/OP07-044, -104/OP05-105, -112/ST29-013, -117/OP06-106 and EB02-057): the encodings agree.
4. Spot-checked the data against the cached official card list (`.cache/track-b/official/`, the 20 OP-04 cards it holds: OP04-010, -016, -024, -029, -031, -032, -036, -044, -056, -064, -077, -083, -089, -092, -095, -096, -100, -104, -105, -112): names, costs, power, counter, attribute (OP04-104 "Strike" confirmed), types and text agree (only bracket style, type order and the "[Trigger]" prefix differ). Checked the name fixes of OP04-069 to -072 against their reprints on the official list (OP14-091 to -094, OP16-036/-037) and the "New Giant Pirates" type of OP04-088 against the other sets.
5. Probes as committed tests in `engine/test/cards/review-op04/probes.test.ts` (6 tests): OP04-058 answered 0; Ice Oni and Chinjao against OP04-082 Kyros's replacement; Kyros with a rested Leader; Ice Oni against a Character whose cost is lowered; OP04-119's protected Character as a legal target.
6. Random games with OP-04 forced in: new `engine/test/support/op04-decks.ts` (every Leader of the set; Queen decks run 4 Ice Oni, 4 Sasaki and 4 Plague Rounds, Crocodile decks 4 Mr.2 and 4 Ms. All Sunday, Rebecca decks 4 Chinjao and 4 Luffy, Doflamingo decks 4 Rosinante and 4 Sugar) and the committed `engine/test/property/op04-games.test.ts` (games.ts: invariants after every action, replay hash, listed actions reduce, unlisted throw). The review ran `OP04_GAMES=800`: 800 games, 180,928 actions, 637 won on damage, 163 decked out, none capped. Temporary wrappers (deleted) mocked `standardDecksFor` and `extraDecksFor` to OP-04 decks and ran `leaks`, `skeleton-diff` and `projection` unchanged with `ENGINE_GAMES=2000`: 12 of 12 pass.
7. `npm run typecheck`, `npm run lint`, `npm run build`; the OP-04 tests with `cards/test` and the goldens (244 files); the full `vitest run` (see Results).

## Findings

### R1 (3) `npm run lint` fails: 10 independent test files are not formatted
- `eslint .` passes; `prettier --check .` reports `engine/test/independent/cards/OP04-044, -046, -049, -053, -055, -063, -064, -067, -068, -070.test.ts` (groups 3 and 4, merged after the "OP-04 lint" commit `6f06f9c6`).
- The batch cannot merge as is (CI runs lint).
- **Fix:** `npx prettier --write` on the ten files, re-run `npm run lint`.

### R2 (3) `cards/data/coverage-report.json` is stale; `cards/test/measure.test.ts` fails
- "is up to date with the card data, scripts and weights" fails at the head. `npm run cards:measure` changes 74 rows: 43 OP-04 cards still listed `unscripted` (OP04-047, -048, -069, -071 to -076, -079 to -082, -084 to -086, -088 to -095, -097 to -106, -108 to -113, -115 to -117) and **31 block 2 promos (P-042 to P-076) that `main` lists as scripted** and this branch lists as `unscripted` again: the branch's report was regenerated before the last groups and then won the merge of `main` (`626bbfcb`, cards/P2).
- Merging as is would put a failing test on `main` and undo the promos' coverage line.
- **Fix:** `npm run cards:measure` at the head (after the merge of `main`), commit the result; never hand-merge the generated file (as m6b-OP-05 R2).

### R3 (3) `engine/test/cards/OP06-088.test.ts` fails: its stand-in Leader is now OP04-039 Rebecca, who cannot attack

- OP06-088 Sai's test "the bonus follows the Leader live: once the Leader attacks and rests it is gone" uses `DRESS_L = 'OP04-039'` (`engine/test/cards/helpers-op06g4.ts`) as a plain {Dressrosa} Leader and attacks with it. OP04-039 is now scripted with "This Leader cannot attack.", so the attack is illegal and the test throws `IllegalAction`. The engine is right; the test's stand-in changed under it. Found only by the full run: the OP-04 card tests do not run OP-06's.
- A failing test on the head: the batch cannot merge as is.
- **Fix:** rest the Leader another way in that test (a planted "rest your Leader" ability, or an attack by a {Dressrosa} Leader without the restriction, such as a vanilla Leader given the type with `withAbilities`/a test def); keep the other OP06-088 cases on Rebecca (they only read her type and state). Grep the other helpers that name an OP-04 card as a stand-in (`helpers-w4sb.ts`, `helpers-op11g2.ts`, `helpers-op13g1.ts` and others); the full run shows no other failure today.

### R4 (2) OP04-024 Sugar: the Leader check is an activation condition, against the colon-less "If" decision
- **Text:** "[Opponent's Turn] [Once Per Turn] When your opponent plays a Character, if your Leader has the [Donquixote Pirates] type, rest up to 1 of your opponent's Characters. Then, rest this Character."
- **Script:** the Leader type is in the ability's `conditions` (audit reading R9): with another Leader the ability never fires and its Once Per Turn is not spent.
- **Standing decision:** DECISIONS 2026-11-24 "A colon-less 'If' is an effect condition, everywhere" (B3A-R1): the ability triggers, its Once Per Turn is spent and nothing happens when the check fails; only an "If" before a cost colon gates activation. The wording is the same shape as OP11-041 Nami ("[Once Per Turn] When ..., if you have 7 or less cards in your hand, draw 1"), which follows it. Every other OP-04 colon-less "If" (OP04-008, -026, -033, -046, -065, -082, -085) is an effect `if`.
- **Reachability:** no difference while the Leader's types are fixed, which they are in every game today; a Leader gaining {Donquixote Pirates} mid-turn would show it (the Once Per Turn). The reading was logged with its alternative, so it was a choice, but against a decision recorded as "everywhere". Hence severity 2.
- **Fix:** move the Leader check into an effect `if` around both rests (keep `opponentsTurn` as the ability condition), update the R9 reading and the author test "must not fire without a {Donquixote Pirates} Leader, and the Once Per Turn is not spent (R9)"; or record OP04-024 as an exception in DECISIONS with the reason.

### R5 (2) The four wave cards have no independent tests
- `engine/test/independent/cards/` has no file for OP04-047 Ice Oni, -048 Sasaki, -069 Mr.2.Bon.Kurei(Bentham) or -086 Chinjao (the wave branch scripted them; the five independent groups did not take them). They are the cards that depend on the new primitives, so they are the ones a blind test is most worth having for; they carry 5 or 6 author tests each and the wave's planted tests.
- The review's probes cover part of it (Ice Oni and Chinjao against a replaced K.O., Ice Oni reading a lowered cost); all pass.
- **Fix:** an independent agent writes about 9 black-box tests for each of the four (runbook step e), from the text and audit readings R14, R15, R16, R22 only.

### R6 (2) The Baroque Works name fix stops at OP-04
- The audit fixed OP04-069 to -072 ("Mr.2" to "Mr.2.Bon.Kurei(Bentham)", "Mr.3(Galdino)", "Mr.4(Babe)", "Mr.5(Gem)"). The same upstream truncation is in other sets: `OP01-083` "Mr.1", `OP01-084` "Mr.2.Bon.Kurei", `OP01-085` "Mr.3", `OP02-063` "Mr.1", `OP02-064` "Mr.2.Bon.Kurei", `OP02-065` "Mr.3", `P-148` "Mr.3". The cached official list confirms one of them: `OP02-063` is "Mr.1(Daz.Bonez)" (`.cache/track-b/official/569901.json`).
- Name filters already in scripts miss those printings: OP09-056 and OP16-040 name "Mr.3(Galdino)", OP14-091 excludes "Mr.2.Bon.Kurei(Bentham)". Rotated cards (block 1), Extra format only, and not OP-04's cards; outside this batch's scope, hence severity 2.
- **Fix:** read the seven against the official list by hand and add name overrides (in the OP-01/OP-02 batches or a data PR); note it in the audit of those sets.

### R7 (1) Nits
- `DISAGREEMENTS-OP-04-g5.md` says the OP04-099 and OP04-111 Q&A rows do not match the printed text. It read each header as coming before its questions. With the header after (as the ledger reads it), Q57 is Olin's [Trigger] ("1 or less Life ... play this card") and Q58 is Hera's [Activate: Main]; both match the text and are tested. The note should say so.
- OP04-024 Q17 is tested with EB01-049 T-Bone standing in for OP03-013 Marco (both K.O. a cost-2 Sugar with an [On Play]). Equivalent for Sugar; point it at Marco when OP-03 is scripted, or plant Marco's text with `withAbilities`.
- `m6b-wave-op04.md` "Results" says no recorded game changes but gives no gate figures (goldens, drill banks); they pass (see Results).

## Items raised by the agents

| Item | Verdict |
| --- | --- |
| OP04-119: the opponent may pick a protected active cost-5 Character as the target of a K.O. effect, and the protection stops the K.O. itself | **Right.** "Cannot be K.O.'d" does not make a Character an illegal choice: QA-OP04 Q45 (OP04-079 Orlumbus) rules exactly this, a Character with "cannot be K.O.'d by effects" can be chosen and is not K.O.'d. Probe `OP04-119 Rosinante, a protected Character is still a legal target` |
| OP04-010: an "up to 1" pick with no candidate shows an empty choice offering only "done" | **Right, by design.** Runbook step d4 and `cards/test/hidden-gate.test.ts`: a pick from the hand is asked at max 0 rather than skipped, so whether a prompt appears says nothing about the hand. The author test pins it |
| OP04-058: does choosing 0 on "add up to 1 DON!!" use its [Once Per Turn]? | **Yes, and the engine does that.** The ability activated and resolved; choosing 0 is a resolution. Probe: answered 0, a second return the same turn does not fire it again (2 active, 8 in the DON!! deck) |
| "You may" costs (OP04-073, -088 [Activate: Main], OP04-094 [Trigger]) have no separate yes/no | **Right.** Activating an [Activate: Main] or a [Trigger] is the choice, as for every earlier set (OP05-105 Satori's [Trigger] has the same "You may trash 1 card from your hand:"). An unpayable [Trigger] cost is not offered (OP04-094 author test with a rested Leader; OP04-117 with no Life) |
| OP04-024's Q17 names OP03-013 Marco; the test uses EB01-049 T-Bone | **Acceptable** (R7) |

## The wave

| Gap | What | Verdict |
| --- | --- | --- |
| G1 `battleEnded` | Fired in `runBattle`'s `end` step after the engine-only `endOfBattle`, for the attacker and the target (the blocker once blocked); the other card must be an opponent's Character still in the Character area matching `battledWith` then; it is the subject (`lki: 'subject'`) | Right. CR 7-1-5-1 timing, before "during this battle" effects expire; Q34 (a K.O.'d Character is in the trash with a new id); a battle ended early by `moved` still reaches `end` and fires only if the other card is still there. Probes: a K.O. replaced by Kyros leaves Kyros on the field, so Ice Oni puts it on the deck bottom; the cost is the current one (a cost-7 lowered to 5 goes) |
| G2 `koed` `inBattleWith: 'self'` | The K.O.'s cause is `battle` and its `src` (the attacker) is the watcher | Right: only the attacker's win K.O.s a Character in a battle (CR 7-1-4-1-2). Probe: a replaced K.O. is no K.O., no draw |
| G3 `attackerPower` | `s.battle.attacker`'s current power, 0 without one; only under `onOpponentAttack` timings | Right; OP04-069 guards with `attackerIs` and the wave test pins that the value is fixed for the turn, not re-read after the battle |
| G4 none | `refCount` after a move from the hand counts the moved cards (ids kept off the field) | Right; the trap is now documented in `dsl.ts` |

**ENGINE_VERSION 0.5.23 unchanged: agreed.** `fireBattleEnded` adds a pending effect only for a `battleEnded` timing, which no card outside OP-04 has, and `fire` changes nothing when nothing matches (`nextMod` is taken only for an added effect); the `koed` qualifier is `true` when absent; `attackerPower` is new; the `fire` subject change is a type widening. The four OP-04 cards already on `main` (OP04-016, -077, -083, -096) are unchanged, so `meta-random-2.json` (2 OP04-016) still replays: the goldens pass. A record holding any newly scripted card carries a different per-game scripts hash, and one holding a card whose data changed (the seven fixes) a different card-data hash, so neither is replayed live.

## Script versus card text

105 of 105 compared; no mismatch in a cost, number, filter, owner, zone, duration, Once Per Turn, timing word or [Trigger]. Checked and right, among others:

- **Leaders.** 001 and 039 "cannot attack" as a permanent; 019 DON!! in the cost area only (Q12); 020 [DON!! x1] and [Your Turn] on the first sentence only, the (1) payable with a DON!! set active by another end-of-turn effect (Q13); 039 the hand check after the colon; 040 Q30 the draw or the Life card, both read at resolution; 058 your DON!! −N costs count, the opponent's return does not, Q39 order, 0 spends Once Per Turn (probe).
- **Colon and "If".** After a cost colon (effect `if`, the cost paid anyway): 039, 059, 060, 061, 063, 091, 098. Colon-less in an [On Play] or [When Attacking] (effect `if`): 008, 026, 033, 046, 065, 082, 085, with the "Then" inside the condition as Q23 rules for Machvise (Q49, Q51, Q52). 024 is the exception (R4). 116 and 064 "Then, if" is its own check after the first step.
- **Base and current values.** 003 base power (Q2); 011 printed power of the revealed card; 118 current cost for the Rush (Q59); 119 base cost (Q60, Q62); 069 the attacker's current power.
- **Counts and boundaries.** 028, 034 active DON!! in the cost area (Q19, Q25); 064 DON!! on the field after the add (Q40); 093, 094, 095 the Event counts itself in the trash (Q53 to Q55); 095 the additional +2000 on the same card (Q56); 112 total Life of both players; 116 total of 4 or less.
- **Choices.** 017 the same card may take both (Q10); 018 two different Characters (Q11); 031 up to 3 among rested Leader and Characters (Q20 to Q22); 043 the Character, then hand or deck bottom by the activating player (Q31, Q32); 044 two different Characters in order; 046 two of one name (Q33); 090 the 7 cards shown, their order the owner's (Q61); 111 two Heras may trash each other, Olin counts as [Charlotte Linlin] (Q58).
- **Costs and optionality.** 002, 006, 009 the active Leader to −5000 payable at 0 power (Q1, Q5, Q7); 016, 055, 115 optional Event costs (Q36 to Q38); 064, 065, 066, 067, 069 [Trigger] DON!! −N plays the card (Q41, Q43, Q44); 079 the K.O. and mill mandatory, a protected Character may be chosen (Q45 to Q47); 081 the mill mandatory (Q48); 082 the replacement needs an active Leader or [Corrida Coliseum] (probe); 102, 117 top-or-bottom Life to hand is not damage.
- **Timing.** 024 not optional on the first Character played (Q15), works while rested (Q14), lost if Sugar leaves first (Q17); 035 a Character set active does not end the attack or block (Q26, Q27); 036 [Counter] only (Q28); 053 an Event's [Trigger] is not an activation (Q35); 083 the protection covers the Characters there at resolution (M6b-Q18); 099 the [Trigger]'s Life check after the card is taken (Q57); 101 [Your Turn] qualifies the [On Play].

## Ledger

`qa_op04.json` has 62 rows, all `tested`; every named test exists and passes. The card attribution follows the PDF layout (header after its questions), including Q57 to Q62 at the end of the file (Olin, Hera, Vivi, Rosinante, Luffy, Rosinante).

## Results

- `npm run typecheck`: pass. `npm run lint`: **fail** (R1; eslint passes, prettier fails on 10 files).
- `npm run build`: pass. Play route 208.9 KB gzipped, cap 217.0 KB; initial JS 88.8 KB (budget 100 KB).
- OP-04 tests (author, wave, independent), `cards/test` and the goldens: 244 files, 10,702 tests, 10,701 pass; **1 fails**: `cards/test/measure.test.ts` (R2).
- Full `vitest run` (with the review tests): 4,839 files pass, **2 fail** (34 skipped); 49,586 tests pass, 33 expected fails, **2 fail**: `cards/test/measure.test.ts` (R2) and `engine/test/cards/OP06-088.test.ts` (R3). The goldens and the drill tests pass.
- Review tests: `engine/test/cards/review-op04/probes.test.ts` 6 pass; `engine/test/property/op04-games.test.ts` 2 pass (800 games at the review's count, 40 by default). Temporary `leaks`, `skeleton-diff` and `projection` wrappers on OP-04 decks at `ENGINE_GAMES=2000`: 12 of 12 pass (deleted).

## Fix round (lead, 2026-12-19)

- **R1** fixed (35ec4799): the ten group 3 independent test files formatted; `npm run lint` passes.
- **R2** fixed (35ec4799): index, registry and coverage regenerated on the branch (OP-04 100%, P unchanged at main's figure).
- **R3** fixed (e0c7c556): `OP06-088.test.ts` strips OP04-039 Rebecca's abilities before the Leader attacks; the other tests that use Rebecca as a stand-in Leader do not attack with her.
- **R4** fixed (f60ec745): OP04-024 Sugar's Leader check is now an effect `if` around both rests (DECISIONS 2026-11-24, colon-less "If"); the ability triggers and spends its Once Per Turn with another Leader. The reading row is now a decision.
- **R5** fixed (e14ea435): 41 blind tests for OP04-047, -048, -069 and -086, 0 disagreements.
- **R6** deferred to its sets: the Baroque Works names of OP01-083 to -085 and OP02-063 to -065 go into the OP-01 and OP-02 audits (Task 13), P-148 into Task 15.
- **R7** nits: left.

Scoped re-review (lead): the fix commits change no engine or DSL source (`git diff 01b4baa6 HEAD -- engine/src cards/src` is empty); the Sugar diff matches OP11-041's shape. The full gate on the branch head decides.
