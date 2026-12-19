# M6b review: OP-08 "Two Legends" (100 scripts) and engine wave G1

**Reviewer:** independent adversarial review (subagent), runbook `docs/runbooks/new-set.md` step f. Brief: find what is wrong; no stake in the scripts.
**Build reviewed:** `cards/OP-08` at `1113e1f5` (everything in `git log main..cards/OP-08`): 100 scripts in `cards/effects/OP-08/`, overrides, author tests `engine/test/cards/OP08-*`, independent tests and `DISAGREEMENTS-OP-08-g1..g5.md`, wave G1 (`35db9795`, `docs/research/m6b-wave-op08.md`, `engine/test/cards/op08-wave/`), the `DECK_RULES` entry for OP08-072, the readings (`docs/research/OP-08-scripting-g*.md`, OPEN-QUESTIONS "Readings taken"). No script or engine file was changed.

**Rule:** severity 4 = crash, hidden-information leak or wrong game result; 3 = a card does something different from its text or ruling (blocks the merge); 2 = minor, edge or test gap; 1 = nit.

**Verdict: FAIL.** One severity 4 (R1: an attack under OP08-043's restriction crashes the reducer once Newgate has left the field) and two severity 3 (R2: OP08-117's [Trigger] is offered with an unpayable cost and raises an Anomaly; R3: OP08-050's "in any order" cannot be chosen). Two severity 2, two severity 1. The other 98 scripts match their text clause by clause; no leak, skeleton or projection failure with OP-08 decks; no data defect.

## Method

1. Dumped all 100 scripts beside `cards/data/sets/OP-08.json` and compared each clause (targets and owners, "up to" vs exact, cost and power boundaries, `type` vs `typeIncludes`, durations, Once Per Turn, `[Your Turn]`/`[Opponent's Turn]`, colon-less "If" vs "If" after a colon, costs vs effects, optionality, [Trigger]s, replacements). Read the official OP-08 Q&A text (`.cache/qa-audit/qa_op08.txt`, 29 rows) against each script and the ledger `docs/research/qa-audit/qa_op08.json`.
2. Ran `engine/test/cards/OP08*`, `engine/test/independent/cards/OP08*`, `engine/test/cards/op08-wave`, `engine/test/qa/qa_op08` and `cards/test` (hidden-gate, script-text, effects-index): 239 files, 8,320 pass, 1 expected fail (the Namule disagreement).
3. Probes (scratch tests, deleted) for the Namule order, OP08-117 and OP08-111 [Trigger]s at low Life, G1 with Newgate gone and with a declined payment, Bonney QA-OP08 Q29 (Trigger K.O.s Bonney first: no draw, correct).
4. Data: Limitless's OP08 list (text display, all 119 cards) and the official English card list (series 569108, both halves of the page) read with WebFetch, comparing every card's [Trigger] presence and leading keywords, and the full text of OP08-040, -043, -045, -050, -053, -068, -069, -075, -076, -104, -113, -114, -116, -117, -118, -119; looked for errata labels on the official list.
5. Random games with OP-08 forced in (new `engine/test/support/op08-decks.ts`: both seats an OP-08 Leader and 50 OP-08 cards in its colours; Marco decks always carry 4 OP08-043 and 4 OP08-050). The committed `engine/test/property/op08-games.test.ts` runs `games.ts` (invariants, replay hash, listed and unlisted actions, `whyNot`) with those decks. A temporary wrapper (deleted) mocked `standardDecksFor` to the same decks and ran the repository's `leaks`, `skeleton-diff` and `projection` properties unchanged at `ENGINE_GAMES=3000`.
6. Read the G1 diff and every consumer of `cannotAttack`/`attackCost` in `engine/src`, `ai/src`, `app/src`.

## Findings

### R1 (4) OP08-043: an attack under the restriction crashes once Newgate has left the field
- **Evidence:** `engine/test/cards/review-OP08-043-source-gone.test.ts` (`it.fails`): Newgate resolves (Whitebeard Leader, 2 Life), p2 K.O.s it on their turn, then attacks with a selected Character. `g.act(attack)` throws `Unknown card instance $…` at `beginAttack` (`engine/src/flow.ts:520`): the cost frame is pushed with `card = m.source` (Newgate's old instance id, gone since it left the field and was re-keyed) and `d.card(card)` throws. The restriction itself survives correctly (`legalActions` offers the attack, the view shows `attackCost.hand = 2`), only the payment crashes.
- **Plausibility:** high. The restriction lasts through the opponent's whole next turn, and that player's first move is often to remove the 10-cost Newgate before attacking.
- **Fix:** do not resolve the source through `d.card` when it is gone. Keep the source's card id on the modifier (or read `m.ab` with the attacker as the frame's card) and call `pushEffect(d, live ? m.source : attacker, live ? d.card(m.source).card : <stored Newgate id>, m.ab, p, 'effect')`, where `live = !!d.s.cards[m.source]`. Turn the `it.fails` into `it`. Check `extras()`/`costText` the same way (they do not throw today).

### R2 (3) OP08-117 Burn Blade: the [Trigger] is offered when its cost cannot be paid; paying raises an Anomaly
- **Evidence:** found by `engine/test/property/op08-games.test.ts` (PROPERTY_SEED=24301, game seed 1183929932: `Anomaly "cost lifeToHand could not be paid" card OP08-117 after trigger activate`) and again by the leak property with OP-08 decks (seed 866124109). Pinned in `engine/test/cards/review-OP08-117-last-life.test.ts`: with Burn Blade as the only Life card, `trigger activate: true` is listed (`it.fails` "cannot be activated") and activating emits an Anomaly (`it.fails` "raises no Anomaly"); the card then goes to the trash instead of the hand.
- **Cause:** the damaged card stays in the Life zone while the [Trigger] decision is open, and `triggerPayable` (`engine/src/actions.ts:391`, `payable` in `eval.ts`) counts it toward `lifeNeeds`. When the cost is paid the card has left the Life area, so `lifeToHandCost` finds none. The card is no longer one of your Life cards (it was removed by the damage), so the cost is unpayable and, by the engine's own rule (OP18-074: an unpayable [Trigger] cost leaves only "decline"), activation must not be offered. The suspicion in the brief is confirmed. Effect conditions are read correctly (the same tests pin OP08-111 "2 or less Life cards" at 3 and 4 Life: right both ways), and with one other Life card the cost takes that card (right).
- **Scope:** OP08-117 is the only scripted [Trigger] with a Life cost (`lifeToHand`, `trashLife`, `turnLifeFace*`) in the whole pool.
- **Fix:** in `triggerPayable`, evaluate the cost with the pending Life card excluded (subtract it from the Life count `payable` reads, or check against the Life zone minus `pendingLife(s)`). Then flip both `it.fails`.

### R3 (3) OP08-050 Namule: "in any order" cannot be chosen; the disagreement is settled for the independent test
- **Evidence:** the independent `it.fails` in `engine/test/independent/cards/OP08-050.test.ts` (6 ordered tops reachable by the text, 3 by the engine) is right. Probe (deleted): picking Sai then Marco and picking Marco then Sai, both placed on top, give the same deck (`Marco, Sai, ...`). Picks of an unordered `choose` are forced into canonical order (ARCHITECTURE §2.3, `choose` helper in `kit.ts`), and the `move` `topOrBottom` branch (`engine/src/effects/run.ts:2462`) places them "in the order picked" with no `order` decision. So the order is decided by instance id, not by the player.
- **Why 3:** with the top chosen, the order decides which of two known cards is drawn next turn; the text gives the player that choice. DECISIONS 2026-11-16 rejected an `order` decision as "a hidden detail ... only on much later draws": true for the bottom, not for the top. `lookAtTop` already has the `order` decision (`run.ts:2756`), so the engine can do it. The same deviation exists in OP11-054 (merged earlier).
- **Fix:** in the `topOrBottom` branch, when 2 or more cards are placed, ask `kind: 'order'` as `lookAtTop` does (at least for the top; for the bottom too to follow the text), amend DECISIONS 2026-11-16, bump ENGINE_VERSION (OP11-054 games change), and turn the `it.fails` into `it`.

### R4 (2) The attack price is not shown before attacking; two AI helpers ignore it
- **App:** `attackCost` is in `ViewCard`, but the only reader is the log line in `app/src/play/game/text.ts`. No card badge or attack-button label shows "trash 2 cards" (the same is true of `cannotAttack`); the player learns the price from the hand prompt after choosing the attack. The prompt is a plain cost `choose` with no decline, which the UI handles; the attack itself works.
- **AI:** `heuristic.ts` `threatMargin` counts the price (G1). `ai/src/search/pirate.ts:336` (`canAttack`) and `ai/src/search/why.ts:84, 363` still treat a taxed Character as a free attacker (and one with fewer than 2 cards in hand as able to attack). Legality comes from `legalActions`, so no illegal move, only weaker heuristics and wrong "why" text.
- **Fix:** show `attackCost.text` on the attacker and in the attack label; pass `attackCost` to `canAttack` and `why.ts` as the heuristic does.

### R5 (2) Test gaps
- No test kept Newgate's restriction alive after Newgate left (R1 would have shown), nor a [Trigger] cost checked against the card being revealed (R2).
- QA-OP08 Q29 (Bonney: the opponent's [Trigger] resolves first, Bonney's draw only if Bonney is still on the field) has no test. Probe: OP08-091's [Trigger] K.O.s Bonney, no draw: right. Add it to `OP08-105.test.ts`.
- QA-OP08 Q24 (S-Hawk's +2000 outside a <Slash> battle) is covered by name in `OP08-114.test.ts`. Q12 (Thatch's trash does not trigger another card's "when a Character is K.O.'d") is asserted only indirectly (the card goes to the trash); add a watcher card to `OP08-045.test.ts`.

### R6 (1) The Q&A ledger is stale
`docs/research/qa-audit/qa_op08.json` still says `not-scripted` for 23 rows whose cards are now scripted and tested (Q1-Q4, Q6-Q8, Q11-Q17, Q19-Q21, Q23-Q27, Q29). Update the verdicts and test names.

### R7 (1) The new OP-08 property test will fail at random seeds until R1 and R2 are fixed
`engine/test/property/op08-games.test.ts` passes at the fixed push seed (40 games) but the nightly seed can hit R2 (about 1 game in 180 here). Intended: it is the regression check for R1/R2. If that is unwanted before the fix, skip it with a note until then.

## Script versus card text

100 of 100 compared. Apart from R2 (an engine cost check) and R3 (an engine placement), no mismatch in a cost, number, filter, owner, zone, duration, Once Per Turn, timing word or [Trigger]. Points most likely to be wrong, checked and right:

- **Leaders.** 001 `giveDon each` with a pick (`upTo 3`, 1 each, Q1); 002 `[DON!! x1]` as `donGiven 1`, exactly 1 placed, the −2000 unconditional; 021 effect condition (no colon); 057 the hand check inside the draw mode; 058 `turnLifeFaceUp 2` needs both face-down (Q15).
- **Colon-less vs after-colon "If":** 040, 059, 062 pay the cost with any Leader (Q8 pattern); 079 both the trash and the opponent's discard inside the If (Q19); 097, 113, 115 "Then" inside the If; 106 the hand-size draw independent of the K.O.
- **Replacements:** 045 mandatory, `leaveField` by the opponent's effect or any `ko`, a trash is not a K.O. (Q12); 029 and 038 `cannotBeKOd` scopes (`effect` vs `opponentEffect`, Q6 by resolution-time marking).
- **Triggers:** all 25 [Trigger] cards carry the ability (Limitless and the official list agree with the data); 068, 104, 111, 113, 114 costs; 094 and 106/112 activate their own [Main]/[On Play]; 056 plays the Stage.
- **Boundaries:** power/cost `lte`/`gte`/`eq 0` as printed; 006 by name in the trash (Q2); 060 count read at resolution (Q16); 063 needs a face-up top card (Q17); 084 +4 on the field only (Q21); 114 +2000 in any battle (Q24); 118 three different cards allowed (Q25), K.O. on current power.
- **Hidden information:** `cards/test/hidden-gate.test.ts` passes; 005, 064, 070, 090, 092, 106 pick over hidden zones at max 0 when nothing matches; 071/073 deck search then shuffle.

## Data (step 4)

**No data defect found.** Limitless (all 119 cards) and the official English list (both halves) give exactly the 25 [Trigger] cards the data has (017, 018, 019, 036, 037, 038, 053, 056, 068, 075, 076, 091, 094, 095, 096, 097, 104, 105, 106, 111, 112, 113, 114, 115, 117), with matching text for the sampled ones (including 075 and 076, the two optcgapi gaps, now carried by overrides), and the same [Blocker] cards (003, 030, 050, 066, 070, 072, 087). The text fixes are right: OP08-118's minus signs, OP08-114's "<Slash>", "Whitebeard Pirates" (040 and 053 checked on the official list). No errata label on any OP-08 card of the official list.

## Readings taken (step 5)

Every OP-08 row of OPEN-QUESTIONS "Readings taken" is the best supported reading; none contradicts an official ruling. Notes: R6 Linlin (one optional cost list) and Sasaki (both rests paid) follow the Bandai cost template; R5 Thatch mandatory follows "instead" with no "you may"; R13 Kaido & Linlin both sides (no "your"); R3 Nekomamushi/Roddy (given DON!! not counted) has no ruling either way and matches OP11-023; the Newgate "two copies cost 4" reading is consistent with each modifier carrying its own cost. The G1 reading (cost at declaration, no attack with fewer than 2 cards) matches OP11-058 Q29.

## G1 (step 7)

| Check | Result |
| --- | --- |
| Legality | `checkAttack` refuses while the cost is unpayable; the Leader is untouched; `whyNot` agrees with `legalActions` in every property game. |
| Payment | Paid before `AttackDeclared` and [When Attacking] (tested); no decline is offered after choosing to attack (probe); each modifier adds its own cost. Crash once the source has left: R1. |
| Duration and set | Fixed at resolution (Q9), Life read at resolution (Q10), ends after the opponent's next turn: tested. |
| View and hidden information | `attackCost` is public text; the hand pick is the attacker's own. Leak, skeleton and projection properties with OP-08 decks: clean. |
| AI | heuristic counts the price; `pirate.ts`/`why.ts` do not (R4). |
| App | log text only (R4). |
| ENGINE_VERSION | Not moving is right: without an `attackCost` modifier the attack takes the old path (`declareAttack` is the moved code) and only OP08-043 makes the modifier, whose games carry a different scripts hash. R3's fix, if it changes OP11-054, does need a bump. |

## Disagreement settled

| Test | Ruling |
| --- | --- |
| OP08-050 "in any order" (`it.fails`, g1) | Independent test right, engine wrong: R3. |

## Random games (step 6)

`op08-games.test.ts` (games.ts checks): 40 games at the push seed (pass), 400 at PROPERTY_SEED 24301 (failed at game 178 on R2), then 3 x 200 at seeds 5001-5003 with the R2 Anomaly filtered out in a temporary local patch (pass): 818 games. Leak, skeleton-diff and projection with OP-08 decks at `ENGINE_GAMES=3000` (200 leak runs per property, 300 projection runs): once failing on R2 (seed 866124109), then clean with R2 filtered. No leak, skeleton difference, foreign-decision problem, invariant or replay failure other than R2.

## Recommendations (in order)

1. R1: fix the gone-source path in `beginAttack`; flip the `it.fails`.
2. R2: exclude the pending Life card in `triggerPayable`; flip both `it.fails`.
3. R3: add the `order` decision to `topOrBottom` placements of 2 or more cards; amend DECISIONS 2026-11-16; ENGINE_VERSION bump; flip the independent `it.fails`.
4. R4, R5: show the attack price; fix `pirate.ts`/`why.ts`; a Q29 test.
5. R6, R7: ledger update; keep or park the OP-08 property test.

## Fix round

One round (runbook step g), on the review branch after `6c32e7a3`. Each fix's test was run against the code before the fix and fails there.

| Finding | Fix | Commit | Test |
| --- | --- | --- | --- |
| R1 (4) OP08-043 attack crashes once Newgate has left | `beginAttack` (`engine/src/flow.ts`): when the `attackCost` modifier's source instance is gone, the attacker stands in as the cost frame's card (the ability lives in the modifier, `mod-<id>`). `extras()`/`costText` read only the modifier and needed nothing. | `7d968b9d` | `engine/test/cards/review-OP08-043-source-gone.test.ts`, now `it`. Its pick was also corrected: p2 holds 3 cards after the draw and trashes 2 (the old test tried to pick all 3). |
| R2 (3) OP08-117 [Trigger] offered with an unpayable Life cost | `triggerPayable` (`engine/src/actions.ts`) checks the [Trigger]'s cost against the Life zone without the revealed card, so it is right for every Life cost (`lifeToHand`, `trashLife`, `turnLifeFace*`), not only this card. As the last Life card, OP08-117 offers only "decline". | `a31d4e3a` | `engine/test/cards/review-OP08-117-last-life.test.ts`: the two `it.fails` are now `it` ("cannot be activated", with `whyNot` refusing it; "declining adds it to the hand, with no Anomaly"). The old "activating pays nothing" case is gone: activation is no longer legal. |
| R3 (3) OP08-050 / OP11-054 "in any order" not choosable | The `move` `topOrBottom` branch (`engine/src/effects/run.ts`) asks an `order` decision after the end, at the top and the bottom, as `lookAtTop` does. The cards leave the hand in a fixed order (by id) and are slotted (`MoveOptions.under` for the top, new; `above` for the bottom), so the other player's events and view are the same for every answer. DECISIONS 2026-12-18 amends 2026-11-16; script `rulings` lines updated; DISAGREEMENTS-OP-08-g1 records the ruling. ENGINE_VERSION 0.5.21 → 0.5.22; goldens and drill banks regenerated (version strings; meta-random-2's scripts version); records tests pass (old records open read-only from snapshots). | `c51712fc` | `engine/test/independent/cards/OP08-050.test.ts` "in any order" is now `it` (6 ordered tops reachable); new `engine/test/cards/m6b-order/top-or-bottom-order.test.ts` (order asked, top and bottom placement by answer, projection identical for both answers). Author tests for OP08-050, OP11-054 and `m4b/actions.test.ts` answer the order and now pin it. |
| R4 (2) AI helpers ignore the attack price | `canAttackNow` (`ai/src/search/pirate.ts`) and both ready-attacker checks in `ai/src/search/why.ts` skip a Character whose `attackCost.hand` exceeds its owner's hand. The app badge part of R4 (showing the price before attacking) is not done. | `f02586fb` | `ai/test/attack-cost-why.test.ts` (`battleFacts` with 1 and 2 cards in hand). |

Build: `npm run build` passes; Play route 215.9 KB gz (cap 216.0; was 215.5).

Also: `6f1f26c6` formats 14 OP-08 author tests and drops an unused import (`npm run lint` failed on the branch).

Not fixed here: R4's app display, R5 (test gaps), R6 (the Q&A ledger: `engine/test/qa-ledger.test.ts` "qa_op08.json" still fails, 23 rows `not-scripted` for scripted cards; Q11, Q16, Q26, Q27 and Q29 have no named test yet), R7 (the OP-08 property test stays; R1 and R2 are fixed).

## Re-review of the fixes

**Reviewer:** independent adversarial re-review (subagent), runbook step g, `git diff 6c32e7a3..8a284765` only.

**Verdict: PASS.** All four fixes are correct and complete for their findings; each fix's test fails with that fix reverted. No new severity 3 or 4. Two new severity 1 notes (S1, S2).

| Finding | Check | Result |
| --- | --- | --- |
| R1 | Reverted `flow.ts`: the test throws `Unknown card instance`. Probes (scratch, deleted): two Newgates on the field, one K.O.'d and both K.O.'d, p2 with 5 cards: the attack costs 4, both cost frames resolve with the attacker standing in, no Anomaly, then the block step. Both K.O.'d and 3 cards in hand: the attack is not listed and `whyNot` refuses it. The frame's card only names the frame (the cost is `owner: 'you'` over the attacking player, no self reference), so the stand-in changes nothing but the prompt's name. | Correct. |
| R2 | Reverted `actions.ts`: "cannot be activated" fails. `triggerPayable` is the only gate (listing at `actions.ts:542`, `whyNot` at `:284`) and it removes the revealed card from the Life zone before `payable`, so it holds for every Life cost (`lifeToHand`, `trashLife`, `turnLifeFace*`), not only OP08-117. No other scripted [Trigger] has a Life cost today. | Correct. |
| R3 | Reverted `run.ts`/`ops/index.ts`: all 4 new tests and the independent "in any order" test fail. The `topOrBottom` `move` from the hand with 2 or more cards is used by OP08-050 and OP11-054 only (OP08-002/056 place 1 card; OP07-053 is not scripted yet and takes the same branch when it is; the "look at N ... top or bottom in any order" cards go through `lookAtTop`, unchanged). Slotting checked by hand: at the top the card goes under the already placed cards ranked above it, at the bottom above those ranked below it, so every answer gives the asked order. `f.tmp.top`/`order` are cleared with `tmp` at the next instruction. Hidden information: a foreign `order` decision projects to its generic prompt (`project.ts`) and is opaque in the search skeleton (`determinize.ts`); the number of `order` asks depends only on the count; the cards leave the hand in id order whatever the answer. The leak, skeleton-diff and projection properties with OP-08 decks (temporary wrapper, deleted) at `ENGINE_GAMES=3000`: clean. AI: new `ai/test/rereview-namule-order.test.ts` (Rookie, Pirate, Warlord play Namule's pick, end and `order` with no fallback). | Correct. |
| R4 | Reverted `ai/src`: the test fails. `canAttackNow` and both `why.ts` checks compare `attackCost.hand` with the owner's hand. The app display is still open (as the fix round says). | Correct for the AI part. |
| Records | 79 random OP-08 games recorded with snapshots under the 0.5.21 engine (`6c32e7a3`'s `engine/src`), verified under 0.5.22: 65 replay live (`engineDiffers`), 14 (games with a Namule placement) refused with `error`, which `liveness` turns into a read-only record (`broken`). Nothing throws. `engine/test/records` and `app/test/store-idb.test.ts`: 52 pass. | Old records open. |

### S1 (1) An old game with a Namule or Nami placement is labelled "its record cannot be replayed"
The 0.5.21 action list has no `order` answer, so replay under 0.5.22 stops on an illegal action and `verifyReplay` says `error`, shown as `broken` rather than `hash` ("replaying it no longer reaches the same positions"). The game still opens read-only; only the wording is less precise.

### S2 (1) `skeleton-diff` "all mode" fails its sample floor at `ENGINE_GAMES=400`
`ENGINE_GAMES=400 npx vitest run engine/test/property`: 36 of 37 pass; "equal views give equal search views (all mode)" with meta decks compares 194 positions, under its floor of 200 (`SEEDS` = 34 at 400). Not a leak and not from this round: the same failure at `6c32e7a3`'s engine, and the test passes at the default 500. A coverage floor that depends on `ENGINE_GAMES` should scale with it or use a fixed minimum of seeds.

### Games played
`ENGINE_GAMES=400` property suite: 940 random games (games 1-4: 400, standard 400, extra 100, OP-08 40) plus the leak, skeleton and projection runs. `op08-games.test.ts` at `OP08_GAMES=400` with `PROPERTY_SEED` 24301 (the seed that hit R2), 7777 and 9001: 1,200 games, pass. OP-08-deck leak/skeleton/projection at `ENGINE_GAMES=3000`: pass. 79 record-compat games. About 2,200 games in all.
