# M6b review: EB-01 "Memorial Collection" (54 scripts) and engine wave G1 to G4

**Reviewer:** independent adversarial review (subagent), runbook `docs/runbooks/new-set.md` step f. Brief: find what is wrong; no stake in the scripts.
**Build reviewed:** `cards/EB-01` at `e670c082` (everything in `git diff main...cards/EB-01`): 54 scripts in `cards/effects/EB-01/` (52 new, EB01-056 and EB01-059 from before; the 7 vanilla or [Blocker]-only cards need none), the EB-01 engine wave G1 to G4 (`docs/research/m6b-wave-eb01.md`, `engine/test/cards/eb01-wave/`), author tests `engine/test/cards/EB01-*`, independent tests groups 1 to 3 and `DISAGREEMENTS-EB-01-g1..g3.md`, the Q&A ledger `docs/research/qa-audit/qa_eb01.json`, the readings (`docs/research/EB-01-scripting-g*.md`, OPEN-QUESTIONS "Readings taken"), the overrides `cards/overrides/EB01-*.json`, and the Play route cap. No script or engine file was changed.

**Rule:** severity 4 = crash, hidden-information leak or wrong game result; 3 = a card does something different from its text or ruling, or the batch cannot merge as is (blocks the merge); 2 = minor, edge or test gap; 1 = nit.

**Verdict: PASS.** No severity 3 or 4. Three severity 2: R1 (the ledger's only `engine-gap` in any set, QA-EB01 Q8 Inazuma, is a coverage gap: OP02-049 Ivankov is unscripted; the engine orders the two [End of Your Turn] effects), R2 (reading R7: Oh Come My Way after a declared block takes the DON!! and changes nothing; the text has no such exception and no ruling backs it), R3 (G3's "the owner forgets the Life cards they knew" had no test). One severity 1 (R4, stale "25/25 tested" lines). Every one of the 54 scripts matches its text and all 25 official Q&A rows; the wave holds up: no crash, leak, skeleton or projection failure with EB-01 decks on both seats, no invariant or replay failure in 940 random EB-01 games; build, lint and typecheck pass; Play 207.0 KB gz, cap 217.

## Method

1. Dumped all 54 scripts beside `cards/data/sets/EB-01.json` and compared each clause (owners, "up to" vs exact, cost and power boundaries, base vs current power, `type` vs `typeIncludes`, durations, Once Per Turn, `[Your Turn]`, "If" before vs after a colon, costs vs effects, optional costs, "Then" inside or outside a condition, [Trigger]s, chooseOne modes). Read the official Q&A (`.cache/qa-audit/qa_eb01.txt`, 25 rows; the card label follows its questions) against each script and the ledger.
2. Read the wave diff (`engine/src/flow.ts` `runKo`, `effects/eval.ts` `sharesColorWith`, `effects/run.ts` `lookAtLife` and the D3 `redirectAttack`, `cards/src/{dsl,dsl-validate}.ts`) and its consumers: the `koed` fire and its matcher for every other `owner` form, `fieldCards`, the negation check, Once Per Turn on a renamed card, `s.renames`, `orderLife`, `markKnown`, `s.known` and the projection (`project.ts`: face-down Life is positional, `knownMap`), the app's event text (`CardsLooked`, `LifeReordered`, `AttackRedirected`), and the validator's `onOppAttack` flag (also set for every [Counter] now; only `redirectAttack` reads it).
3. Probes committed in `engine/test/cards/review-eb01/`: R1 (`EB01-022-q8.test.ts`, 3 tests) and R3 (`G3-owner-forgets.test.ts`); both pass (no confirmed defect, so no `it.fails`). R2 is already pinned by the author test "reading R7".
4. Random games with EB-01 forced in (new `engine/test/support/eb01-decks.ts`, committed `engine/test/property/eb01-games.test.ts`), temporary wrappers (deleted) for `leaks`, `skeleton-diff` and `projection`, and a temporary counter (deleted) that checked the wave cards resolve.
5. `npm run build` with the bundle budget, `npm run typecheck`, `npm run lint`, the EB-01 tests.

## Findings

### R1 (2) QA-EB01 Q8 (EB01-022 Inazuma) is not an engine gap
- **Ruling:** Q8: with OP02-049 Emporio.Ivankov as Leader and no hand at the end of the turn, after Ivankov's draw 2, Inazuma may draw 2 more.
- **Ledger:** row 8 is `engine-gap`, the only one in all 50 ledgers, and its paraphrase says "the engine offers no ordering, so Inazuma resolves first. A script/engine contradiction." `DISAGREEMENTS-EB-01-g1.md` says the same.
- **What happens:** OP02-049 has no script (`defs['OP02-049'].abilities` is empty), so with the real Leader only Inazuma activates; there is nothing to order. With Ivankov's ability planted, the engine offers both orders (CR 8-6-1), Ivankov first draws 4 and Inazuma first draws 2. The script reads the hand when it resolves, which is what Q8 needs. This is a scenery gap of the kind the OP-06 review set aside ("not reproducible" notes), not an engine gap; the author test `EB01-022.test.ts` already shows the ruling with the planted Leader.
- **Evidence:** `engine/test/cards/review-eb01/EB01-022-q8.test.ts` (3 tests, pass).
- **Fix:** ledger row 8 → `tested`, citing the author test (planted Ivankov) and the review test; reword its `about`. In `engine/test/independent/cards/EB01-022.test.ts` plant Ivankov's ability with `withAbilities` and flip the `it.fails` to `it` (or keep it as a note tied to OP02-049 being unscripted); add a "Resolved" note to `DISAGREEMENTS-EB-01-g1.md`. When OP02-049 is scripted, the independent test runs on the real card.

### R2 (2) EB01-038 Oh Come My Way after a declared block: the DON!! is spent and nothing changes (reading R7)
- **Text:** "[Counter] DON!! −1: If your Leader's type includes "Baroque Works", select 1 of your Characters. Change the attack target to the selected Character."
- **Script/runtime:** the D3 runtime stops when `battle.blocker !== null`, so after a [Blocker] was used the Event still takes the DON!! −1 and the target stays the blocker (author test "reading R7", which passes).
- **Assessment:** no Q&A covers it (Q13 and Q14 are about the new target, not an earlier block; the Q&A cache has no ruling on changing a target after a block). The text has no exception, a Blocker only changes the target as this card does, and nothing in the rules makes a target fixed once a block happened; the D3 stop was written for [On Your Opponent's Attack], which always precedes the Block Step. The alternative (the selected Character becomes the target; the blocker stays rested) reads closer to the text. Rare in play (a player who blocked rarely redirects), and the player is not forced to pay, so not severity 3.
- **Fix:** either let a [Counter] redirect change the target after a block (an `ifBlocked` flag on the D3 stop: [On Your Opponent's Attack] cannot meet a blocker, a [Counter] can), with a DECISIONS line; or keep R7 and log it as an open question for an official ruling. In both cases the UI should not offer a redirect that cannot change anything without saying so.

### R3 (2) G3: "the owner forgets the face-down Life cards they knew" was untested
- The wave changed `run.ts` so that after an opponent's look-and-reorder the Life's owner drops those cards from `known` (DECISIONS 2026-12-18). The wave tests check that the owner learns nothing new, not that a card they knew is forgotten; with that line disabled every wave, author and independent EB-01 test stays green (checked); only the review test fails.
- **Evidence:** `engine/test/cards/review-eb01/G3-owner-forgets.test.ts` (passes on the real Viola): p2 knows its third Life card, p1 moves it to the top; p2's view no longer names it, p1's names all three. Face-down Life is positional in the projection, so no handle links the card to its new place: forgetting is the whole of the rule, and it works.
- **Fix:** keep the review test (or move it into `eb01-wave/g3-look-opponent-life.test.ts`).

### R4 (1) Stale lines
- `m6b-wave-eb01.md` "Other changes": "All 25 rows are `tested`" and `docs/STATUS.md` "Q&A ledger 25/25 tested": row 8 is `engine-gap` (24/25 until R1 is fixed).

## Script versus card text

54 of 54 compared, all 25 Q&A rows checked against the scripts and the ledger's card mapping (all 25 mapped to the right card). No mismatch in a cost, number, filter, owner, zone, duration, Once Per Turn, timing word or [Trigger]. Checked and right:

- **Leaders.** 001 the hand Counter only on Characters without one, +1000 kept (Q1); 021 the return as a "you may" cost, payable with an empty DON!! deck (Q7); 040 the face-up cost needs a face-down top card (Q15).
- **"Then" inside a condition:** 028 the opponent's return inside the {Impel Down} check (Q11), the opponent chooses (Q10); 029 the bottom placement inside the cost-4 check, the card stays on top otherwise (Q12).
- **"Then" as a plain sequence:** 013 the draw; 019; 042 the −2 cost seen by the played card's [On Play] (Q16); 046 the K.O. reads the cost after the −1; 059 and 060 the Life trash, unchanged at 1 or 0 Life (Q22, Q24); 059 [Trigger] without its own card (Q23).
- **After-colon "If":** 002, 031, 033, 034 pay the cost with any Leader; 012, 035, 036 condition-only.
- **Base vs current power:** 010 base 6000 / 5000; 011 base 1000 with DON!! given (Q4); 061 current power of the selected card, then this card's DON!! on top (Q25).
- **Counts and thresholds:** 003 Life <= 2, kept after (Q2); 014 rested DON!! in the cost area / 3; 022 hand <= 2 at resolution; 024 Hamlet included (Q9); 026 hand <= 1, either player's Character; 027 Events in trash / 2; 050 30 with the Event in the trash; 054 Life <= 1; 058.
- **Names and types:** 012 another [Cavendish] of any number (Q5); 013 not [Kouzuki Hiyori]; 033 cost exactly 5, not [Blueno]; 042 not [Scarlet]; 043 type including "CP", 3 cards, not [Spandine]; 044 [Spandam]; 060 [Enel].
- **Durations and keywords:** 001 until the start of your next turn; 045 [Rush] this turn, kept (Q17); 053 face-up to either end, the [Trigger] a total of 2.
- **Replacements and K.O. watchers:** 008 by any effect, not offered without an Event or Stage (Q3); 057 `koCause: opponentEffect`.
- **Costs:** 004 the active Leader −5000; 011, 016, 044, 048 rest self; 013, 042 trash self; 030 the Stage then the hand card; 038, 051 optional costs; 051 not payable with 1 card in the deck (Q19).
- **Wave cards:** 020 the return then `ifDid`, the play shares no color (Q6); 038 any state (Q13), the new target cannot block (Q14); 047 its own K.O. (Q18), either player's, one use for several; 052 faces kept (Q20), order unchanged (Q21).

## Engine wave (step c)

| Gap | Check | Result |
| --- | --- | --- |
| G1 `koed` owner `any` | The K.O.'d card's trash instance is added only for its owner's fire and only an `owner: 'any'` watcher matches it (every other form keeps `p === owner` / `p !== owner`); not when negated (`dv` read on the field). The field instance fires for a mate K.O.'d first and cannot resolve once it left (G29); the trash instance is a new card, so Once Per Turn allows it. Stages excluded. | Correct. |
| G2 `sharesColorWith` | Follows the bound card through `s.renames` to the hand; printed colors; a gone card matches nothing; `not` gives "a different color". Only EB01-020 uses it. | Correct. |
| G3 `lookAtLife` opponent all | Reads and reorders the owner's Life, faces and handles kept, the controller marked as knowing, the owner's `known` cleared for those cards (R3), events carry counts only, `LifeReordered` names the owner. Face-down Life is positional, so no linkage. Leak, skeleton-diff and projection with Viola in the decks: clean. | Correct; test gap R3. |
| G4 `redirectAttack` in a [Counter] | Validator only; `onOppAttack` now also true for every [Counter], read only by `redirectAttack`. The runtime refuses the attacker's own side and the damage steps; it stops after a block (R2). | Correct as built; reading R2. |
| ENGINE_VERSION | Not bumped. Agree: the new paths are reached only by the four new scripts. | Agree. |
| Play route cap | 207.0 KB gz, cap 217.0. | Passes. |

## Readings taken

Every EB-01 row of OPEN-QUESTIONS "Readings taken" is the best supported reading except EB01-038 R7 (R2), which has no ruling and where the alternative reads closer to the text. Notes: EB01-014 not counting given DON!! as rested and EB01-008 counting either player's effect follow the established readings; EB01-047's new-card Once Per Turn after a K.O. follows the zone-change rule.

## Disagreements settled

| Test | Ruling |
| --- | --- |
| EB01-022 Q8 (g1, `it.fails`) | Not an engine gap: OP02-049 is unscripted; the engine orders the two effects when it has both (R1). |
| Groups 2 and 3 | No disagreements. |

## Random games

Decks (`engine/test/support/eb01-decks.ts`): an EB-01 Leader or one of three Leaders from other sets added for the Leader conditions (OP13-001 Luffy {Supernovas}, OP01-062 Crocodile {Baroque Works}, OP18-021 Franky {Water Seven}), and 50 EB-01 cards in its colors, the wave cards forced four times: Laboon 047 and Viola 052 with Kyros; Chambres 020 with Luffy and Franky; Oh Come My Way 038 with Hannyabal and Crocodile.

- `eb01-games.test.ts`: 40 games at the push seed, then 300 each at `PROPERTY_SEED` 24301, 7777 and 9001 (`EB01_GAMES=300`): **940 games**, about 162,000 actions, all pass (755 by damage at 0 Life, 185 by deck out; none capped, no Anomaly).
- In 300 of those games (temporary counter): Laboon's watcher activated 226 times, Viola 56 (33 looks at the opponent's Life, 33 reorders), Chambres 260 activations, Oh Come My Way 179 (21 redirects).
- Leak, skeleton-diff and projection with EB-01 decks (temporary wrappers, deleted): at `ENGINE_GAMES=1500` (projection with the meta lists also swapped for EB-01 decks), and the EB-01 variants again at `ENGINE_GAMES=4500 PROPERTY_SEED=5150`: all pass.
- No leak, skeleton difference, foreign-decision problem, invariant or replay failure.

## Checks run

- `npm run typecheck`, `npm run lint`: pass (the review's files included).
- `engine/test/cards/EB01*`, `engine/test/independent/cards/EB01*`, `engine/test/cards/eb01-wave`, `engine/test/cards/m6b-w7`, `engine/test/qa-ledger.test.ts`, `engine/test/qa/qa_eb01.test.ts`, `cards/test`: 152 files, 8915 pass, 1 expected fail (Q8, R1); `engine/test/cards/review-eb01`: 4 pass.
- `npm run build`: passes; Route Play 207.0 KB gz, cap 217.0.
- CI note: the m11-board e2e failure on main was the test reading the Leader mid-landing (the fx-card-in overshoot); main `e0431205` waits for the landing and restores the 1 px slack. Not an EB-01 issue.

## Recommendations (in order)

1. R1: ledger row 8 → `tested`; plant Ivankov in the independent test and close the g1 disagreement.
2. R2: decide R7 (allow the [Counter] redirect after a block, or log it as an open question).
3. R3: keep the owner-forgets test.
4. R4: correct the two "25/25" lines.

## Fix round (lead, 2026-12-19)

- R1: ledger row 8 is `tested`, citing the review test with Ivankov planted; the g1 disagreement is marked resolved; the independent `it.fails` stays until OP02-049 is scripted (Task 13).
- R2: kept reading R7 (no change of target after a block); it is in OPEN-QUESTIONS "Readings taken" for an official ruling.
- R3: the review test `G3-owner-forgets.test.ts` stays as the coverage.
- R4: the wave note's line is corrected; STATUS is rewritten at the merge.
