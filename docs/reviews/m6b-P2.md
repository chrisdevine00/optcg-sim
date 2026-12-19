# M6b review: block 2 promos (31 cards of set P, 29 scripts)

**Reviewer:** independent adversarial review (subagent), runbook `docs/runbooks/new-set.md` step f. Brief: find what is wrong; no stake in the scripts.
**Build reviewed:** `cards/P2` at `ebf1ecc6` (everything in `git diff main...cards/P2`): 29 new scripts in `cards/effects/P/` (P-045 and P-070 are keyword-only, no script), author tests `engine/test/cards/P-0*`, independent tests and `DISAGREEMENTS-P2-g1.md`/`-g2.md`, the ledger rows (`qa_promotion-cards.json` rows 24 to 29, `qa_op17.json` Q17 now on the real P-067), the readings (`docs/research/P2-scripting-g1.md`, `-g2.md`, OPEN-QUESTIONS "Readings taken"), the 31 overrides `cards/overrides/P-0*.json`, and the Play route cap. The audit is `docs/research/m6b-audit/promos-block2.md`. No script or engine file was changed.

**Rule:** severity 4 = crash, hidden-information leak or wrong game result; 3 = a card does something different from its text or ruling, or the batch cannot merge as is (blocks the merge); 2 = minor, edge or test gap; 1 = nit.

**Verdict: FAIL** on one severity 3, R1: `npm run lint` fails on the branch (5 ESLint errors in three of its test files, 14 of its files not Prettier-formatted), so CI's lint step fails and the batch cannot merge as is; the fix is mechanical (remove five unused imports, run Prettier) and changes no behaviour. No severity 4. Three severity 2: R2 (the "look at 5 ... top or bottom in any order" cards P-049, P-068, P-074 are documented as a per-card split, in their rulings strings, two OPEN-QUESTIONS rows and the audit, though an official ruling says all five go together, which is what the engine does and what every test asserts), R3 (the `refCount`-after-a-move hazard: no live bug in any of the 1,934 scripts and P-059 is right, but the trap is recorded nowhere but a scripting note and nothing guards it), R4 (the "give up to 1 rested DON!!" decline of P-069 and P-075 was untested). One severity 1 (R5, P-059's prompt does not say the chosen Characters are returned). Every one of the 29 scripts matches its text and the 6 official rulings; every promo with a scripted twin plays as its twin; all 31 overrides match the official card list (29 cards, every printing) or Limitless (P-066, P-067); no crash, leak, skeleton or projection failure with the promos on both seats, no invariant or replay failure in 940 random games (plus 600 counted games); build and typecheck pass (lint passes once R1 is fixed); Play 207.1 KB gz, cap 217.

## Method

1. Dumped the 29 scripts beside `cards/data/sets/P.json` and compared each clause (owners, "up to" vs exact, cost and Life thresholds, `[DON!! x1]`, `[Your Turn]`, "If" before vs after a colon, costs vs effects, optional costs, "Then", durations, Once Per Turn, [Trigger]s). Read the official promotion-card Q&A (`.cache/qa-audit/qa_promotion-cards.txt`; the card label follows its questions) for rows 24 to 29 and QA-OP17 Q17 against the scripts and the ledger.
2. Compared every promo with its set twin (an exact effect-text match over every set file, scripts compared with labels and rulings stripped) and with the near-twins the audit names.
3. Data: every promo's name, category, colours, cost or Life, power, Counter, attributes, types, text, [Trigger] and block compared by script with every printing in the cached official list (`.cache/track-b/official/*.json`, main tree): 29 cards, 73 printings. P-066 and P-067 are not on the cached pages and were read against their Limitless page.
4. The `refCount` hazard: read `moveCard` (`engine/src/ops/index.ts`: a card leaving the leader, character or stage zone is rekeyed) and `numOf` (`engine/src/effects/eval.ts`: `refCount` filters the bound ids by `s.cards`); scanned every loaded script (1,934) for a name bound on a field selector, then moved or K.O.'d off the field, then read by `refCount`, `refStat`, `ref` or `sharesColorWith` (costs and `delayed` steps included).
5. Probes committed in `engine/test/cards/review-p2/` (5 tests, all pass): `P-059-refcount.test.ts` (R3 and reading R12), `give-up-to-1.test.ts` (R4).
6. Random games with the promos forced in (new `engine/test/support/p2-decks.ts`, committed `engine/test/property/p2-games.test.ts`), temporary wrappers (deleted) for `leaks`, `skeleton-diff` and `projection`, and a temporary counter (deleted) of the promos' activations.
7. `npm run build` with the bundle budget, `npm run typecheck`, `npm run lint`, the P tests, the ledger test, `qa_op17`, `cards/test`.

## Findings

### R1 (3) `npm run lint` fails on the branch: the batch cannot merge as is

- **ESLint** (5 errors, all unused imports in three of the branch's new tests): `engine/test/cards/P-060.test.ts` (`dec`, `expectDecision`), `engine/test/independent/cards/P-057.test.ts` (`PW`), `engine/test/independent/cards/P-060.test.ts` (`choose`, `VN`).
- **Prettier** (`prettier --check .`): 14 files of the branch are not formatted: `cards/overrides/P-045.json`, `P-050.json`, `P-070.json`, `P-076.json` and `engine/test/independent/cards/P-057`, `P-059`, `P-060`, `P-062`, `P-066`, `P-067`, `P-068`, `P-069`, `P-073`, `P-074` `.test.ts`. Nothing else in the repository fails.
- `ci.yml` runs `npm run lint`, so CI fails on this head. `npm run typecheck` and `npm run build` pass; the tests are unaffected.
- **Fix:** remove the five imports, `npx prettier --write` the 14 files (a reformat of the JSON overrides does not change their content), rerun `npm run lint`.

### R2 (2) "Look at 5 ... place them at the top or bottom of the deck in any order" is documented as a split; the ruling and the engine put all five together

- **Text:** P-049, P-068, P-074: "Look at 5 cards from the top of your deck and place them at the top or bottom of the deck in any order."
- **Ruling:** the same wording is ruled: all the looked-at cards go to the top or all to the bottom, in an order chosen, never split (QA-OP01 row 61, OP01-077 Perona: "can I place 1 card on the top and 4 cards on the bottom? No"; QA-OP17 Q23, OP17-050, `tested`). `lookAtTop` `topOrBottomAnyOrder` does exactly that (`run.ts`, one top-or-bottom question, then the order), and every author and independent test of the three cards asserts it (author "or all of them at the bottom"; the g2 independent notes cite the Perona ruling).
- **Docs say the opposite:** the `rulings` of P-049, P-068 and P-074 ("each card goes to the end you choose, in any order (as EB03-023)"), the OPEN-QUESTIONS rows for P-068 and P-074 (reading "Each card to the end the owner chooses"; alternative "One end for all five", which is the behaviour), and the audit's R17. A ruled clause is also not a "reading without an official ruling".
- **Fix:** reword the three `rulings` strings ("all 5 to the top or all to the bottom, in an order chosen (QA-OP01 OP01-077, QA-OP17 Q23)"; `rulings` is not in `textHash`), drop the P-068 and P-074 rows from OPEN-QUESTIONS "Readings taken" (or restate them as ruled), and correct the audit's R17.

### R3 (2) `refCount` after a move off the field: no live bug, P-059 is right, the trap is unguarded

- **Engine:** a Character leaving the field becomes a new object with a fresh id (CR 3-1-6, `moveCard` `d.rekey`), and `refCount` counts only the bound ids still in `s.cards`; `s.renames` is per draft and is followed only by `sharesColorWith`. So "move any number of your Characters, bind R; +N × refCount R" counts 0 after the move. Moves that do not leave the field keep the id (hand → deck for P-046, trash → deck for OP07-091), so those counts are right.
- **P-059:** scripted as `select` (bind), then the power (+2000 × the chosen count, to up to 1 Leader or Character not chosen), then the `move` of the bound cards (OP06-095's order). Checked: the bonus counts the Characters chosen, the chosen ones cannot receive it (they leave first in the text), none chosen skips the target question, the Leader condition gates all of it. Probe `P-059-refcount.test.ts`: the audit's shape planted on P-059 returns two Characters and gives +0 (the hazard, pinned); the script gives +4000; returning the attacked Character ends the battle with no damage and the Character in the hand (reading R12, untested before).
- **Scan of every script (1,934):** no script reads a bound name after moving it off the field. The two hits of the scan are not bugs: EB01-020 reads `sharesColorWith` R after returning R, and `sharesColorWith` follows `s.renames` (EB-01 review G2, tested on the real card); OP07-118 excludes `ref: 'first'` in its second K.O. after the first K.O., and a K.O.'d card is gone anyway while a replaced K.O. keeps its id, so "a different Character" holds either way.
- **The gap:** the hazard is written down only in `P2-scripting-g2.md` "Engine notes" (as a "suspected bug"). There is no DECISIONS line, the validator does not flag the shape, and the audit still gives the broken composition for P-059 (section 1 and its notes: "move ... bind R ... +2000 × refCount R") and says in R12 that "`refCount` counts the chosen cards". The next script with "return/K.O. any number ... for each" can repeat it and pass review only if a test counts.
- **Fix:** a DECISIONS entry (the rule: bind with `select`, read the count, then move; or K.O. last), plus either a validator error for `refCount`/`refStat`/`ref` of a name after a field-leaving `move`/`ko` of that name, or make `refCount` follow the move (record the new id in the binding when `moveCard` rekeys a bound card). Correct the audit's P-059 note and R12. Keep the review probe.

### R4 (2) "Give up to 1 rested DON!!" (P-069, P-075): the decline was untested

- With n 1 and an exact target, `giveDon` asks the target as a min-0 pick, so `done` gives none (DECISIONS, OP14-R4). P-069 and P-075 have 34 author and independent tests between them; none declines. Probe `give-up-to-1.test.ts`: P-075's [On Play] and P-069's [Activate: Main] both give nothing on `done` (P-069's Once Per Turn is spent). Both pass.
- **Fix:** keep the probe (or move one test into each card's author file).

### R5 (1) P-059's prompt does not say the Characters are returned

- The question reads "The World's Continuation: choose up to 2 of your Characters." (a `select`, as OP06-095's K.O. choice); only the ability label says what happens to them. A `verb` on `select` ("return") would make the prompt say so; cosmetic.

## Script versus card text

29 of 29 compared; the 6 official rulings (QA-PROMO rows 24 to 29, QA-OP17 Q17) checked against the scripts and the ledger, every row mapped to the right card (the header-after-questions layout was read correctly for P-048, P-055 twice, P-057, P-058, P-060). No mismatch in a cost, number, filter, owner, zone, duration, Once Per Turn, timing word or [Trigger]. Checked and right:

- **Leaders.** P-047: [DON!! x1] as an activation condition, the hand count as an effect `if` read at resolution (audit reading R1). P-076: an exact {Navy} hand card as the cost, Once Per Turn, −1 cost this turn on up to 1 opposing Character; the attribute fix makes it `Special` only, as OP05-041.
- **[DON!! x1] permanents:** P-044 (hand ≤ 4, both turns), P-050 (also `[Your Turn]`, [Blocker] in the script and the override), P-052 and P-054 (OP03-008's battle guard by <Slash>/<Strike> plus `donGiven: 1`).
- **Hand and Life gates:** P-048 your Life ≥ 4 at resolution, the opponent chooses from their own hand (Q24), nothing with an empty hand; P-051 the public hand size gate, the pick is the decline (OP15-002); P-053 hand ≤ 3 after Nami left the hand, opponent Characters only; P-066 `[Your Turn]`, hand ≤ 5, every {Kuja Pirates} Character, Hancock included.
- **Owner:** P-043 and P-056 a Character of either player (no "your opponent's", as OP14-058 and OP09-058's [Trigger]); P-053, P-063, P-076 opponent only; P-055 the opponent's Character, the opponent choosing (Q25), the cost payable with none (Q26).
- **Costs:** P-055 exactly 2 hand cards; P-056 `restDon: 2` (optional on an auto); P-060 `costOptional` rest of an active [Uta] Leader or Character (Q29); P-068 `trashSelf`; P-073 `lifeToHand` top or bottom, Once Per Turn; P-074 `move` self to hand (OP08-041).
- **Uta Events:** P-057 `skipRefresh` on up to 2 rested cost ≤ 4 (Q27 tested), its [Trigger] runs the [Main] (the Leader is checked, as OP18-058); P-058 the Leader read at resolution, the set-active `delayed` to the end of the turn and its selector read then (Q28), the [Trigger] with no Leader condition and immediate; P-059 (R3); P-060 active cost-area DON!! only (as OP06-020).
- **Others:** P-046 all or nothing, the owner orders, the draw equals the number placed (hand → deck keeps the ids, so the count is right; an empty hand draws 0); P-062 "Then" unconditional, the Life add mandatory; P-065 read once, kept to the start of your next turn (QA-EB01 Q17 wording); P-067 the lock while rested, any of your [Eustass"Captain"Kid] Characters (Q17 now on the real script); P-075 the [On Play] give (EB01-007) and the [When Attacking] draw-then-trash both inside the cost ≥ 8 check, Luffy counted by current cost.

## Promos and their set twins

| Promo | Twin | Text | Script |
| --- | --- | --- | --- |
| P-042 | OP12-104 | same | same |
| P-045 | OP18-104 (and OP04-014, unscripted) | same | keyword-only on both (P-045 no script, OP18-104 an empty script with [Banish]); same play |
| P-049 | EB03-023 (and OP01-077, unscripted) | same | same; only P-049 has a `rulings` line, and it is wrong (R2) |
| P-062 | OP06-034 | same (spacing) | same |
| P-069 | EB01-007, ST23-005, OP16-052 (OP03-009 unscripted) | same | same (OP16-052 differs only in the ability id) |
| P-070 | ST29-011 and 15 other scripted vanilla [Blocker]s | same | keyword-only; same play |
| P-052 / P-054 | OP03-008 (first ability) | adds [DON!! x1]; P-054 <Strike> | OP03-008's guard plus `donGiven: 1` |
| P-067 | OP01-051 (first ability, unscripted) | drops [DON!! x1] [Opponent's Turn] | OP17-044's lock shape without the Leader condition; both turns (reading) |
| P-074 | OP08-041 (cost) + EB03-023 (effect) | same parts | same cost and same look |
| P-060 | OP06-011 (cost) | same cost wording | same cost selector; `costOptional` as an Event (OP18-058) |
| P-076 | OP05-041 (same Leader stats) | different ability | n/a; attributes now match OP05-041 |
| P-043 | ST03-014 (unscripted) | same | n/a; OP14-058/OP09-058's either-player reading |

No promo differs in behaviour from a scripted twin with the same text.

## Overrides and data

All 31 are `verified: true`. The data matches the official list on every field of every printing of the 29 listed cards (73 printings, series 569901, 569801, 569301, 569302, 569016), block 2 on each; the only textual differences are glyphs (➁ for "(2)", the full-width minus on P-076, `{FILM}` for `[FILM]`, a missing space in "[Activate:Main][Once Per Turn]") and the Live Action printing `P-052_p1`'s lost <Slash>, all known and cosmetic. The audit's eight fixes are in: P-055 Counter 1000, P-076 attributes `Special`, [Banish] on P-045 and [Blocker] on P-050 and P-070, the three text patches (P-058, P-073, P-074). P-066 and P-067 match their Limitless pages (text, stats, types, block 2). Manifest: `override: verified` 2,295 = `printed keywords` 2,295. The coverage report has no block 2 promo left in the backlog.

## Readings taken

Every P row of OPEN-QUESTIONS "Readings taken" is the best supported reading, except P-068 and P-074 (R2), which are ruled and are worded opposite to the behaviour. Notes: P-057 R10 (the mark stays on a card set active and rested again before the Refresh Phase) goes beyond Q27, which rules only on a card left active; the alternative is plausible, the reading follows the continuous-effect rule and is logged. P-059's count of chosen Characters (a replaced return still counts) is consistent with R3's order.

## Disagreements settled

| Test | Ruling |
| --- | --- |
| Groups 1 and 2 | No disagreements, no `it.fails`. The g1 note (P-049 one end for all five) and the g2 note (P-068, P-074, the Perona ruling) are right; the scripts' own rulings lines are not (R2). |

## Random games

Decks (`engine/test/support/p2-decks.ts`): six Leaders covering every promo colour: P-047 Luffy (Blue), P-076 Sakazuki (Blue/Black), ST11-001 Uta (Green, unscripted: its name is what the Uta Events read), OP06-001 Uta (Purple/Red), EB01-040 Kyros (Black/Yellow), EB01-021 Hannyabal (Blue/Purple). Up to 12 promos of the Leader's colours four times each, the rest scripted or effectless cards of those colours ({FILM} with the Uta Leaders, {Navy} with Sakazuki, EB-01 with Kyros and Hannyabal). Every non-Leader promo appears (checked in the test).

- `p2-games.test.ts`: 40 games at the push seed, then 300 each at `PROPERTY_SEED` 24301, 7777 and 9001 (`P2_GAMES=300`): **940 games**, all pass (invariants, replay hash, listed and unlisted actions).
- Temporary counter (300 games each at two seeds, invariants on): every promo was played; activations in the first 300 included P-046 245, P-049 290, P-053 336, P-055 242, P-056 335, P-062 197, P-074 210, P-076 98, P-047 66, P-048 13, P-065 62, P-073 37, P-075 144 [On Play] and 97 [When Attacking]; P-057 127 plays (10 `skipRefresh` marks), P-058 129 end-of-turn set-actives, P-059 25 plays (10 Characters returned, 15 power changes), P-060 126 plays; [Trigger]s revealed for P-042, P-057 and P-058. No `Anomaly`.
- Leak, skeleton-diff and projection with P2 decks (temporary wrappers, deleted; Standard-deck variants and the projection's meta lists swapped for P2 decks): at `ENGINE_GAMES=1500`, and again at `ENGINE_GAMES=4500 PROPERTY_SEED=5150`: all pass.
- No leak, skeleton difference, foreign-decision problem, invariant or replay failure.

## Checks run

- `npm run typecheck`: passes. `npm run lint`: fails on the branch's own files (R1); the review's files pass ESLint and Prettier.
- `engine/test/cards/P-0*`, `engine/test/independent/cards/P-0*`, `engine/test/qa-ledger.test.ts`, `engine/test/qa/qa_op17.test.ts`, `engine/test/cards/coverage.test.ts`, `cards/test`: 91 files, 10,580 pass; `engine/test/cards/review-p2`: 5 pass.
- `npm run build`: passes; Route Play 207.1 KB gz, cap 217.0.

## Recommendations (in order)

1. R1: fix the five unused imports and run Prettier on the 14 files (blocks the merge).
2. R2: reword the P-049, P-068, P-074 `rulings` lines to the official ruling; drop or restate the two OPEN-QUESTIONS rows; correct the audit's R17.
3. R3: a DECISIONS entry for the select-count-then-move rule, and a validator check (or `refCount` that follows the rekey); correct the audit's P-059 note and R12.
4. R4: keep the give-up-to-1 probe.
5. R5: optional, a `verb` on P-059's `select`.

## Fix round

Merged `cards/P2` (8b973c67) with main (the OP-05 merge; `docs/OPEN-QUESTIONS.md` kept both sets of rows, `cards/data/manifest.json` and `coverage-report.json` regenerated with `cards:update` (no `--refresh`), `cards:effects-index`, `cards:measure`, `cards:report`). No engine code changed.

- **R1 fixed.** The five unused imports are removed (`engine/test/cards/P-060.test.ts`, `engine/test/independent/cards/P-057.test.ts`, `P-060.test.ts`) and Prettier was run on the 14 files; `npm run lint` passes.
- **R2 fixed (text only).** The `rulings` of P-049, P-068 and P-074 now cite QA-OP01 OP01-077 and QA-OP17 Q23: all 5 to the top or all to the bottom, in an order chosen, never split. The P-068 and P-074 rows are dropped from OPEN-QUESTIONS "Readings taken" (a ruled clause is not a reading) and the audit's R17 says it is ruled.
- **R3 fixed.** The trap is written on `refCount` in `cards/src/dsl.ts` (bind with `select`, read the count, then `move`/`ko` last; ids that survive a move, and `sharesColorWith`, are safe). The audit's P-059 table row, section 3 note, composition summary and R12 now describe the real order (`select`, power, `move`). The review's probe `engine/test/cards/review-p2/P-059-refcount.test.ts` already pins the hazard and the script, so no new test was added. The validator check or a `refCount` that follows the rekey would be engine or validator work and is not done; the doc comment is the guard.
- **R4 kept.** The probe `give-up-to-1.test.ts` stays; the review asks for nothing more.
- **R5 not done.** `select` has no `verb` field: the prompt text is fixed to "choose" in `engine/src/effects/run.ts` (the action `select` branch), so "return" needs an engine change. P-059's script is unchanged, so `cards:effects-index` and `cards:measure` were rerun only for the merge. Left for an engine wave.
