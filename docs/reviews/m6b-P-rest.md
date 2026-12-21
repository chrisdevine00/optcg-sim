# M6b review: the last promos (P-071 to P-148, 39 cards) and OP14-020, engine wave P-rest G1 and the ST01-012 fix

(DRAFT for docs/reviews/m6b-P-rest.md: the reviewer's write to the review worktree was blocked by the session's worktree hook, so it is staged here.)

**Reviewer:** independent adversarial review (subagent), runbook `docs/runbooks/new-set.md` step f.
**Build reviewed:** `cards/P-rest` at `862c9747` (`git diff main...cards/P-rest`, 200 files). No script or engine file was changed by the review.

**Rule:** severity 4 = crash, hidden-information leak or wrong game result; 3 = a card does something different from its text or ruling, or the batch cannot merge as is; 2 = minor, edge or test gap; 1 = nit.

**Verdict: FAIL.** Two severity 3 (R1 P-086 DON!! −3 can make its second cost unpayable; R2 `npm run lint` fails on three override files), one severity 2 (R3 latent battle-duration player restriction outside battle), three severity 1 (R4 stale "only P-097" lines; R5 g2 notes say all verified; R6 P-112 pick shape). Every other script matches its text; the Japanese-sourced texts match the official Japanese list (re-read); the wave and the ST01-012 switch are right and replay-safe; the ADR 0007 exception is exactly the nine cards and cannot widen silently. 400 random games without P-086: pass.

## Method

1. All 40 scripts dumped beside cards/data and compared clause by clause.
2. The 31 batch cards on the English official list (`.cache/track-b/official`) compared field by field: typographic differences only. P-086, P-114 and the seven Live Action promos are not on it.
3. P-114, P-136, P-138, P-139, P-140, P-142, P-147, P-148 re-read on the official Japanese list (2026-12-21).
4. Engine diff read with `restrict` (player branch), `duration`, `expireModifiers` at `endExpire`, `blockBarredForPlayer`, the `block` check, the validator, `record.ts`.
5. Probes `engine/test/cards/review-prest/probes.test.ts`: R1 as `it.fails`; ST01-012's lock ends with its battle.
6. Ledgers and readings (`check-readings --set P-rest`, each OPEN-QUESTIONS row against its script).
7. Random games: `engine/test/support/p-rest-decks.ts` + `engine/test/property/p-rest-games.test.ts` (Leaders P-086, P-117, OP14-020, ST01-001 with 4 ST01-012, ST03-001, ST04-001, ST06-001, ST07-001; batch cards of the Leader's colours up to 4 copies; P-117 decks blue {East Blue} only, as setup enforces). P-086 drawn only with `PREST_LEADERS=all` until R1 is fixed.
8. Gates: typecheck, prettier and eslint on changed files, changed tests + qa-ledger + deck-format + cards/test + app/test, build.

## Findings

### R1 (3) P-086 Trafalgar Law: DON!! −3 can make the second cost unpayable
- Cost `[donMinus 3, move 1 of your Characters with power >= 3000 to deck bottom]`. Payability is checked before paying; the DON!! return picker offers a given DON!! even when its return drops the only qualifying Character below 3000. The second cost has no candidate: `anomaly()` ("cost field cost could not be paid"), effect stops; 3 DON!! and the Once Per Turn are spent for nothing.
- Evidence: random seed 1502623581 (PROPERTY_SEED 24301, part 117): P-136 Usopp 2000 + 1 given DON!!, cost area 4 active 1 rested; picks costActive, costRested, given. Reproduced in the probe with EB02-017. Hit at game 11, inside the default 40-game run. Author tests' `payDon` takes cost-area DON!! first, so they never hit it. Only P-086 has a DON!! −N followed by a current-power cost.
- Fix: extend the picker's `reserve` lookahead (E-D6) so a given DON!! whose return leaves a later field cost without candidates is not offered; then drop `.fails` from the probe and restore P-086 in `DRAWN`.

### R2 (3) `npm run lint` fails
- `cards/overrides/P-114.json`, `P-140.json`, `P-148.json`: `"keywords": ["Blocker"]` on one line; `prettier --check` fails; CI step 1 is `npm run lint`.
- Fix: `npx prettier --write` those three files.

### R3 (2) Player `restrict` with `duration: 'battle'` outside a battle (latent)
- In `run.ts`, the player branch returns before the guard `if (spec.duration === 'battle' && !d.s.battle) return 'next'`; such a modifier would expire only at the next battle's end, barring that battle. Validator accepts it. No card today (ST01-012 acts from [When Attacking]; probe confirms its lock ends with the battle).
- Fix: move the guard above the player branch.

### R4 (1) Stale "only P-097 uses it"
- DECISIONS 2026-12-21 "Versions" and `m6b-wave-prest.md` "Results"/last section still say only P-097 makes the modifier and ST01-012 is "not changed"; `5e840a6a` switched ST01-012. Conclusion stands (records holding ST01-012 get a new scripts version and open read-only; no golden holds it).
- Fix: name ST01-012 in both.

### R5 (1) `P-rest-scripting-g2.md` line 5 "all `verified: true`"
- Eight of its cards are `verified: false` since `893e9c7c`. Fix the line.

### R6 (1) P-112 `giveDon` to `pick: { exactly: 1 }` while P-101/P-103 (same words) use `upTo: 1`
- Behaviour is right (the independent test declines it), but the note's "the engine asks the pick at min 0" describes the engine, not the script. Fix: `upTo: 1` as P-101, or say so in the note.

## Leaders
- P-086: text right; R1.
- P-117: right (East Blue deck rule, printed types; deck-out win, 17 rule wins in 400 games; [DON!! x1] optional mill). DECK_RULES entry equals script; setup refuses a non-East Blue deck.
- OP14-020: right (Q8, Q9, Q60; current attribute).

## Engine
- Player `cannotActivateBlocker`: right; validator gated; `check` and `legalActions` share it; later [Blocker]s covered.
- ST01-012 battle duration: right; every battle reaches `endExpire`, which expires all `battle` modifiers incl. the Leader's; a second attack is blockable (probe, Q9).
- ENGINE_VERSION 0.5.23: agreed. No old record can hold `playerCannotBlock`; records with P-097/ST01-012 fail `scriptsVersionOf` and open read-only.

## Disagreement notes judged
- P-083 prompt with no Character in hand (accept refused): right and leak-safe.
- P-084/P-091 empty up-to-1 from hand: right (hidden hand).
- P-104 targetable then stays: right (protection stops removal, not choice).

## ADR 0007 exception
- List = P-086, P-114, P-136, P-138, P-139, P-140, P-142, P-147, P-148; data.test requires listed cards scripted and unverified, unlisted scripted cards verified; dsl.test `verified === !listed`. Cannot widen without editing the file. Japanese texts (re-read) match each override and script, stats and types included.

## Ledgers and readings
- QA-PROMO Q30, Q31; QA-OP14 Q8, Q9, Q60: tested, cited tests match. check-readings P-rest: 49 rows, missing 0; rows defensible.

## Results
- typecheck pass; eslint pass; prettier 3 fail (R2).
- build pass, Play 210.9 KB gz (cap 217.0).
- 216 test files: 13,013 pass, 1 skipped, 1 expected fail (R1 probe); the only failure was the property test with P-086 drawn (R1), since narrowed.
- Random games PREST_GAMES=400 (seed 24301, no P-086): 75,408 actions, 329 damage wins, 54 deck-outs, 17 P-117 rule wins, none capped; 141,079 listed reduced, 590,173 unlisted threw: pass.

## Fix round (lead, 2026-12-21)

- R2: `npx prettier --write` on P-114, P-140, P-148 overrides; all overrides pass `prettier --check`.
- R3: the "during this battle" guard moved above the player branch of `restrict` in `engine/src/effects/run.ts`; new test in `engine/test/cards/prest-wave/g1-player-cannot-block.test.ts` ("review m6b-P-rest R3 ...") fails on the old code, passes now.
- R4: DECISIONS 2026-12-21 and `m6b-wave-prest.md` name ST01-012 as the second user of the player form.
- R5: `P-rest-scripting-g2.md` names the eight unverified cards.
- R6: P-112 `pick: { upTo: 1 }`, as P-101 and P-103.
- R1: engine fix on branch `fix/prest-r1` (DON!! −N picker lookahead), merged separately.
- R1 fixed on `fix/prest-r1` (8b3b8e2f): the E-D6 lookahead covers DON!! returns followed by other costs (`donReturnFits`, `DecisionState.fits`); the probe is a plain test, P-086 is back in the random games; three new tests, two fail on the old engine. ENGINE_VERSION unchanged (DECISIONS): of 22 scripts with a DON!! return before another cost, only P-086 has a later cost that depends on which DON!! go.
