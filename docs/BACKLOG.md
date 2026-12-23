# Backlog

Ordered by value (PROMPT.md "After M10"). Items carried from closed milestones carry their source.

1. **Warlord at least 65% against Pirate** (PLAN M5b target, not met; DECISIONS 2026-11-23). Measured 61.5% (123/200), flat in budget. Leads: tune the heuristic's weights by self-play on a larger sample than 200 games; give the opponent's turn in rollouts a policy that removes Characters and counters like a player; score defence decisions on shared samples. Use the parallel gate runner pattern (13 processes, about 13 minutes per 200 games) and always re-check on fresh seeds.
2. **M10 must close these M6 carries** (**note, M10 fix round: M6-14 is deferred by the M10 plan, DECISIONS 2026-11-27 "M10 plan", and BACKLOG §14; it stays open pending the owner's yes to that deferral, since this item is his instruction**) (docs/reviews/m6-review.md; F17 states them as requirements): M6-3 arrow keys in the builder grid, Tab between panes, Enter/Backspace to add and remove, `A` to cycle art (F17 steps 1 and 6); N-2 the grid's 127 Tab stops (roving focus fixes it) and a skip link back from the deck pane; M6-14 colour and set filters, DON!! deck size, group by category; severity 1 items M6-11, 15, 17 to 21, N-4 (Setup's automation line beside an invalid deck; "Unknown card" for every card when loading fails).
3. ~~Sealed mode.~~ Built 2026-12-04 for OP-18 (ADR 0016); carries in §24.
4. More AI depth: Emperor measurably stronger than Warlord.
5. More archetypes.
6. Japanese-format toggle.
7. Replay sharing by URL.

## 3. M6b-1 design items left stats-only (DECISIONS 2026-11-23 "M6b-1 decisions")

- D1 rules-changing Leaders OP13-079 Imu, OP13-003 Roger, OP15-022 Brook (per-leader rule flags).
- D5 whole-side [On Play] negation, OP09-081 Marshall.D.Teach (needs a ruling on [Trigger] [On Play]).
- D7 a battle watcher registered by an Activate effect, OP12-020.
Details and options: `docs/research/m6b-runtime-audit.md` §3.
**Reopened 2026-12-21** (DECISIONS "D1, D5 and D7 reopened"): OP13-003, OP15-022, OP09-081 and OP12-020 are scripted on the held engine wave (`docs/research/m6b-wave-held.md`, branch `wave/held`); OP13-079 needs no new primitive (held audit P-D1b, group A).

## 4. EB-05 review nits (docs/reviews/m6b-EB-05.md)

- EB05-R5 (sev 1): EB05-043 asks K.O.-or-rest before checking that any Character is a legal target.
- EB05-R6 (sev 1): unverified older cards print [Blocker] with `keywords: []` (ST08-006 etc.), so printed-value reads miss it; closed by the Standard-wide Limitless verification run.
- Test kit: `engine/test/independent/cards/eb05/kit-b.ts` `beginUse` accepts every optional prompt, which can hide a missing "up to" prompt; narrow it before reuse.
- ~~E-Q11 revisit~~ done 2026-11-24 (`addDon` asks a count).


## 6. OP-13 batch (2026-11-24, docs/reviews/m6b-OP-13.md)

- Engine (OP13-R5, severity 1): `giveDon` with `each` and fixed targets (no `upTo` on the target pick: OP13-042 Newgate "your Leader and 1 of your Characters up to 2 rested DON!! each", OP14-105 "each of your Characters") asks a count per target of 1..M, never 0, so a fixed target cannot be given none. The text ("up to") allows 0 per target, and with fixed targets "fewer targets" cannot express it (STB5-R1 rejected a 0 option only where it could). Not done: a None option per target adds a prompt per target (OP14-105 has up to six targets and M = 1, so every target would be asked "1 DON!! / None"), for a case the review calls unobservable in practice (Newgate costs 10, so all DON!! are rested and giving is nearly always better). A cleaner shape wants a design decision: one up-front "how many in total" question for fixed-target gives, or a 0 option only when M is above 1. OP13-081 Koala is already fine: with an exact target and one DON!! the target pick ends with `done` (test added).
- OP13-104 Hiyori (OP13-R8): the runtime adds a deck-top card to the top of Life whatever `position` says (`run.ts` `move`, deck top to Life). The validator rejects `bottom` for this move, so it is unreachable; a script-level test pins `top`.

## 5. OP-15 batch (2026-11-24)

- ~~Engine: `play { from: 'self' }` plays the source card from wherever it now is, not from the zone the text names (found by the OP-15 group 2 scripter: OP15-080 Oars, paying the deck-bottom cost with Oars itself, would play it from the deck bottom). OP15-080 uses `from: 'trash'` with `isSelf`; OP17-015, OP16-014, ST30-008 pay hand costs and cannot hit it. Fix: the validator should reject `from: 'self'` play where a cost can move the source, or the runtime should check the source's zone.~~ Fixed 2026-11-24 (M6b-2 wave 4, engine 0.5.15): `play` with `from: 'self'` offers the card only where its text names (the `resolving` slot of a [Trigger], the trash for any other ability); a card a cost moved elsewhere is not played. Test `engine/test/cards/m6b-w4/backlog-play-self.test.ts`.
- Engine (OP15-R2): `cannotBeRested` needs a source-card-type filter. OP15-024 Usopp "cannot be rested by your opponent's Leader and Character effects" over-protects against opposing Event and Stage effects (independent disagreement A-2, still an `it.fails`). `restrictionMod` and the derived `cannotBeRestedByOpp` boolean carry no source card type; the effect context knows the source card, so an `effectSource: ['Leader','Character']` qualifier on `by` is the fix. Accepted approximation until then.
- OP15-090 Perona (OP15-R5): with an empty hand the hand-trash replacement is offered and only "decline" is legal. The hand size is public, so it is only a needless prompt; left as is.
- ~~Engine/view (OP15-R7): skeleton versus view mismatch for a card being played at a "Character area is full, choose 1 to trash" prompt: `determinize.ts` `seenBy` treats a card on a `play` frame as known (CR 2-7-2) but `project.ts` `canSee` does not reveal it. Probe: review random games, life mode, seed 956, viewer p2, step 112, `projectForSearch(...).skeleton.state.cards.$k000009.card`. Tried adding the play-frame card to `canSee`: the skeleton mismatch disappears but `leaks.test.ts` "views and observed autoSkip are invariant under hidden permutations" fails. Either the view reveals it and the leak property exempts the card being played, or the skeleton stops treating it as known. No secret is shown today.~~ Fixed 2026-11-24: the view reveals a card past `pay` on a `play` frame (and hides its hand slot); see DECISIONS.
- ~~Engine gap (not in the M6b-1 audit), for wave 4: `[DON!! xN] [On K.O.]` (OP14-051 Hatchan). A `donGiven` condition on an `onKO` auto reads the card after it is in the trash, where its DON!! have returned, so it never fires. `leaveField` already records `lki.don`; `runKo` passes only `{ cause }` to `fire`. Needed: `donGiven` on an `onKO` auto reads the last-known value (via `ev`, like G28 `koCause`). No scripted card uses the combination today (checked 2026-11-24).~~ Fixed 2026-11-24 (M6b-2 wave 4, engine 0.5.15): `runKo` passes the K.O.'d card's given DON!! as `ev.don` (only when the card has such a condition) and a `donGiven` condition reads it. Test `engine/test/cards/m6b-w4/g34-dongiven.test.ts`.
- Engine gap (OP-12 group 3 scripter): an `attack` timing that names both `attacker` and `target` matches on either side alone (`attackMatch` in engine/src/flow.ts uses `target` only for the defender and `attacker` only for the attacker), so "when this Leader attacks your opponent's Leader" (OP12-081 Koala Leader) also fires on an attack on a Character. Fix: require both to match when both are given. **Fixed 2026-11-25** (`attackMatch` requires the other side too; planted test `engine/test/cards/m6b-b3a/attack-both-sides.test.ts`); OP12-081 scripted.

## 7. Block 3 batch A review, severity 1 (2026-11-25, docs/reviews/m6b-block3-A.md)

- B3B-R9: the generic prompt of a multi-limit effect (OP10-098: "K.O. up to 1 of your opponent's Characters") does not show the cost limit of the pick in progress; UI text only.
- B3B-R10: six older scripts have author tests but no independent test: OP10-067, OP10-114, ST17-004, ST21-003, ST21-014, ST21-017.
- B3B-R11: OP10-035 Brook, the Leader is always eligible for "cost 5 or less" (M6b-Q48, open; consistent with OP15-024).
- B3B-R12: OP10-036 Perona, the Once Per Turn is spent by the first rest by your effect whether or not a DON!! can be set active (M6b-Q30, open); a rest paid as a cost does not count.
- B3B-R13: ST20-004 mutation `lte: 3` was not run by the review (its pattern did not match); the cost bound is covered by the author suite. Run it when the mutation harness is next used.
- B3C-R4: OP09-041 "set up to 2 of your Characters as active" offers every Character, active ones included (legal but pointless choices). Filtering `state: 'rested'` would shorten the prompt; the text does not say "rested", so no rules change.
- B3C-R5: EB02-023 Crocodile "(a cost of yours counts as an effect)" (M6b-Q20): no scripted card returns an opponent's Character as a cost, so the reading cannot be observed yet; revisit when one is scripted.

## 8. Waves 5 to 7 fix round, engine part (docs/reviews/m6b-waves5-7.md)

- W57-R11 (severity 1): G48 (OP10-033 Nami, M6b-Q69) holds a count of rested DON!!, not particular ones. If the opponent returns rested DON!! before their Refresh (a DON!! -N cost or an effect), the count is capped by the rested DON!! left and another rested one stays held. The rules would hold the chosen one, which would then be gone. DON!! are not individual objects in the engine (the cost area is two counts), so the fix is a design change (identity for held DON!!), not a one-liner. Rare: the held DON!! would have to be returned in the one turn between the effect and the Refresh.
- Other self-leaving costs (a `move` cost of this card, G52) do not carry the source into a later K.O. by the same effect (W57-R6 covers `trashSelf` only). No scripted card does it.

## 9. Leftovers batch fix round (docs/reviews/m6b-leftovers.md)

- LF-R8 (severity 1): the app log (`app/src/play/game/text.ts`) writes `DonReturned` only when `to` is `donDeck`, so the cost of ST28-004 Momonosuke (`returnGivenDon`: given DON!! go rested to the cost area) leaves no log line. Not a one-line addition: the same `DonReturned` with `to: costRested` is also emitted when a Character holding DON!! leaves the field (`ops/index.ts`) and at the Refresh Phase, so logging the event as is would add a line to every such event. Wanted: a log line only for the cost, for example by giving the cost its own `reason` on the event and printing "Return N given DON!! to the cost area rested".
- LF-R3 (severity 2, not a defect): the OP12-028 Hiyori mutant `upTo: 1` to `exactly: 1` is equivalent. `lookAtTop` always asks its take with `min: 0` (a search may take nothing, so asking for a match would tell the opponent what the top cards hold); the existing author test "taking nothing is allowed" already declines a matching card and passes with the mutant.

## 10. Wave 8 (docs/research/m6b-wave8.md)

- W8-N1 (severity 1): a DON!! rest whose only candidates are DON!! (`rest` of `donCostArea`, `exactly: N` below the active count) asks which DON!! class although there is one (`selectRest`). PRB02-005 therefore shows its opponent a one-answer prompt at the start of their Main Phase; OP11-024, OP11-035 and OP12-018 already ask the same. Auto-answering it changes the tests and recorded flows of those three cards (ENGINE_VERSION), so it was left out of wave 8.
- W8-N2 (severity 1): an Event activated from the trash by an effect (EB03-031) runs with its source still in the trash; a [Main] that names "this card" would read it there. No such Event is known; revisit if one is scripted.
- W8-N3 (severity 1, fix round R5): mutants killed by one suite only and not yet pinned in the author files: OP15-014 `baseCost` to `cost` (the independent suite's Just Watch Me, Ace!!! case), OP16-079 duration `thisTurn` (the Rush), OP12-041 DON!! add `upTo: true` to `false`. OP12-041's boundary of 3 and "choose none" are pinned (`w8-fix-round-r2.test.ts`).

## 10. Review search (M8-2, 2026-11-26)

- The public lethal search caps on busy late-game boards (3 to 5 attackers, 5 or 6 hidden cards), so the review marks those turns "Not fully checked" (44% of turns on the 303-decision fixture). A sharper refutation bound over hidden counters would settle most of them; shared with L-03 (Unknown rate) and the M5b search budget. The review gate holds this under a 50% ceiling.

## 11. M8 review, scope carries (docs/reviews/m8-review.md, fix round)

- M8-R10: lethal given away covers only a lost-by-damage last game with a Blocker attack the turn before (not a Character attack, not a missed block or counter); mulligan flags only for sourced guides (OP05-098 and OP08-098 never). Documented in `docs/design/m8-plan.md` "Scope limits". The in-app copy should say "checked: Blocker attacks" (app part of the fix round).
- M8-R6 follow-up: the counter-wasted bound counts every draw and every re-activation conservatively, so it fails (flag becomes Hindsight or none) while they hold unspent DON!! and a list with cheap re-activators. A sharper bound (the cost of the drawing card, a draw effect's real amount, once-per-turn) would keep more E04-style flags `any-hand`. Measure the rate on the gate fixture before tightening.
- ~~M8-R8 app follow-up~~ **Done 2026-11-26:** `sanitizeRecord` keeps `final` (rebuilt field by field) and `Session.restore` recomputes it with `finalOf` (tests `app/test/record-final.test.ts`, `session.test.ts`).

## 12. ~~First paint waits for the store (M8 boot, 2026-11-26)~~ done in M10 WP1

Done: React renders at once and `StoreGate` holds only the routes that read saved data (DECISIONS 2026-11-27 "M10 WP1"; `app/e2e/first-paint.spec.ts`). Kept for the record:

- `main.tsx` awaits `initStore()` (IndexedDB open and migration, capped at 3 s) before the first render, so the first paint waits on IndexedDB. Render a shell first and open the store in parallel (only the save path, History and Settings → Data need it). Target: M10 performance pass (first playable board under 3 s on a throttled profile).

## 13. M9 review, scope carries (docs/reviews/m9-review.md, fix round)

- M9-R10: most counter and DON!! flags from real games cannot become drill items (a counter step carries pending state `scenarioOf` refuses; DON!! and target are practised in place); no any-hand lethal or counter flag came out of 15 seeded Rookie games, so the harder-hand path is tested on the bank's records only. Wanted: a modifier-free cut at the Main before a counter, a planted E01 game through `puzzleResponse` and `materialise`, and the flag list saying why a flag cannot be practised as a puzzle.
- M9-R5 follow-up: the review's mulligan flag still says "From the <Leader> guide (sourced)" for a guide whose rule is tagged inference (its e2e asserts the text); the drill label says "(sourced baseline, inference)". Carry the basis on the flag and change both together.
- M9-R4 follow-up: Progress cannot show why a timed session did not earn the badge (it stores `timedOk` only); the summary says it.

## 14. M10 carries (WP7, 2026-11-27)

- **Life-tile caption** (M10 WP7 cut): the caption item lives in `app/src/play/board/Board.tsx`, outside WP7's files; not built. The midline's truncated activity text now has a `title` tooltip (the full text was already its accessible name).
- **M6-14, M6-15, M6-17 to M6-21** (builder filters by colour and set, DON!! deck size, group by category, and the M6 review's smaller items): cut from M10 by the M10 plan (DECISIONS 2026-11-27 "M10 plan"); BACKLOG §2 had named M6-14 for M10.
- **Builder tab stops:** 12 from the search box to the deck name (127 before); the spec's "12 or fewer to the last action" is not met literally (the page is under 25 stops).
- **The Warlord's wait on the worker (M10 WP3, DECISIONS 2026-11-27 "M10 WP3"):** setup and transfer are 1 to 22 ms of it; the wait is the turn plan's remainder (about 1.8 to 1.95 s, the budget less the turn-start animation) plus decision searches the animation does not hide (0.4 to 2.3 s a turn), 2.3 to 4.3 s for the four turns measured. board.md §5.2's 1.8 s target holds only for the plan. **Measured miss (M10 fix round, M10-R3): in the app's millisecond mode a typical Warlord turn takes 9.2 s against the 8 s requirement, and the wait is 2.3 to 4.3 s against 1.8 s;** the requirement stays, the nightly bounds are 12 s and 6 s (1.5 times, and the worst measured wait plus headroom) and print requirement and observation. Options when someone owns it: start decision searches earlier than the previous move's animation (they are requested after the move is applied), or give a defence or follow-up decision a smaller budget than 400 ms. Both change the AI's strength or the pacing and need the strength gates.
- **Memoising the board's cards (M10 WP3):** `BoardCard` is not `memo`ised and its props are new objects each render; the human turn first drops frames at 8x CPU slowdown (the requirement is 4x). Worth doing only if the nightly's software compositor misses the bound.

## 15. OP-18 carries (docs/reviews/m6b-OP-18.md, 2026-11-27)

- ~~R4: Rookie and the AI helpers (`ai/src/session.ts` `counterOf`, `ai/src/choose.ts`, `ai/src/search/hint-line.ts`) read the printed Counter, so a Stage under OP18-021 Franky ranks as 0 for them; the search AIs and the review use the engine's value. The lethal profile (`ai/src/search/lethal/profile.ts`) also counts only printed Counters in the opponent's hidden hand, so it underestimates a Franky deck's defence. For Track C (Franky as an archetype).~~ Fixed 2026-11-28 (M11 Track C): `leaderCounterGrants` (`ai/src/knowledge.ts`) reads a Leader's public hand-Counter grant from its script and `counterValueOf(card, leaderId)` applies it (archetype average and biggest Counter, the lethal profile's plain Counter and defence bound, the review's hand totals, the lethal threat's own hand); Rookie takes the engine's value from the view. Tests `ai/test/counter-grant.test.ts`.
- ~~OP18-117 Buster Call (OP-18 wave G7, size L)~~ done 2026-12-05 (DECISIONS; `engine/test/cards/m6b-op18/g7.test.ts`). Was: "play up to a total of 5 {Vice Admiral} type Character cards with different card names from your deck or trash. Then, shuffle your deck" needs a whole-deck search (a `deck` selector zone whose candidates the opponent's view hides, deck order never told) and a `shuffleDeck` action with a `DeckShuffled` event; the "trash all of your Life cards" cost is done (G4). Stats-only until then (10 of 3,324 cached decklists).
- ~~OP18-R8~~ done 2026-11-28 (ENGINE_VERSION 0.5.19, `giveDon.upTo`). Was (severity 2): `giveDon` with `each` over targets with no pick ("your Leader and all of your Characters ... up to 2 rested DON!! each", OP18-046) never offers 0 for a target (E-Q11, CR 4-8-1). Fix in the `each` branch of `run.ts` (offer "None" when there is no target pick); it changes older cards with the same shape, so bump ENGINE_VERSION and re-record goldens. The blind `it.fails` in `engine/test/independent/cards/op18/OP18-046.test.ts` turns into a test.
- ~~OP18-R9~~ done 2026-11-28 (`CardView/ViewCard.playCost`, the Play labels). Was (severity 2): the view and the Play labels show the card's cost, not the engine's play cost, so OP18-097's discount is invisible (the button says "rest 5 DON!!" and rests 4). Add `ViewCard.playCost` from `playCostOf` for the viewer's own hand cards and read it in `app/src/play/game/Game.tsx` and `rail/Decision.tsx` Play labels and the hand plate; optionally in `ai/src/search/pirate.ts` heuristics. Legality is right.

- Upstream optcgapi regression seen 2026-11-29 (not taken): a `--refresh` returned the starter-deck texts with their line breaks dropped (19 scripted cards: ST15-002, ST20-005, ST21-014, ST22-003, ST22-005, ST23-002, ST24-001, ST24-002, ST27-003 to 005, ST28-002, ST28-004, ST29-014, ST29-016, ST30-001, ST30-010 to 012) and ST02-010's type as "Hawkins \ Pirates Supernovas". The next refresh: if it persists, repair it in the normalizer (a missing break before a bracketed keyword, the backslash type separator) rather than accept the run-on text; never pass `--allow-script-changes` for it. Until then the build uses the 2026-11-28 cache.
- **Seen again and wider on 2026-12-15 (not taken):** 296 texts with lost line breaks, and broken stats, types and triggers on OP-18. The weekly `update.yml` cards job will stop on it; `cards:update -- --printings` is the way to take new cards and printings meanwhile.
- 44 printings have no scan at either source, and 10 promos have no known block (P-136, 138, 139, 140, 142, 147, 148, 700, 800, 900).
- OP-18 images come from optcgapi since 2026-12-15; its OP-18 text is still Limitless's. Was: the Limitless CDN (ADR 0015 amendment, 2026-11-29). When optcgapi has OP-18, its rows and images replace them; then check that no artwork still has `source: "limitless"` before removing OP-18 from `LIMITLESS_PRODUCTS`.

## 16. M11 Track C carries (2026-11-28)

- ~~Franky OP18-021 lists in the cached OP18-era standings run OP08-067 Charlotte Pudding (5 of 11 decks), OP05-074 Eustass "Captain" Kid and OP05-040 Birdcage (block 2, held, unscripted). The three lists chosen need none of them, so the block-2 exception was not taken; script them (runbook new-set d to g) before a list that uses them is added. P-111 and OP05-076 appear in older EB02-010 decks (not in the chosen lists).~~ **Pudding done 2026-11-28 (DECISIONS "M11: Pudding scripted, Franky's 2nd-place list"):** OP08-067 is scripted as a named exception to the block-2 hold. Still held and unscripted: OP05-074 Eustass "Captain" Kid and OP05-040 Birdcage (the 34th-place Franky list, 3-2 of 95, runs both and stays out), OP05-076 and P-111 (older EB02-010 lists).
- ~~The counter drill bank holds no Franky item and the lethal/DON!! banks few; the generators sample pairs by seed in order and stop at their class caps, so a Franky-specific item (a Stage played free, a Stage as the Counter) needs a seeded pairing for the leader.~~ Done 2026-11-28 (DECISIONS "M11 Track C drills"): a focus pass per Leader; no "none" lethal item is any-hand for these two lists.
- The mulligan trainer's unsourced rule (OP05-098, OP08-098, OP12-061 say "no sourced rule" or carry no handbook tag) still has no items; only EB02-010 and OP18-021 (labelled "our reasoning") were added.
- **Luffy (EB02-010) game-plan seed 3 is weak** (M11 Track C fix round): "play Sanji & Pudding before the Leader's DON!! −2" read 5/10 at 40 games against a 0.8 threshold (3/8 earlier). The rate check passes only because n is small. The `playBeforeActivate` bias is not steering the Pirate enough; look at its weight against the activation bonus, or the order in which candidates are scored. **Improved 2026-11-29** (DECISIONS "Franky's Pudding first"): the bias now also counts DON!! spent elsewhere first and a second copy, and rewards the play; a 40-game sweep read 10/13 (5/14 before on the same seeds). **Fixed 2026-11-29** with the seed 1 change: 45/48 at 40 games.
- ~~**Luffy's playbook biases cost games**~~ **Fixed 2026-11-29** (DECISIONS "Luffy's DON!! −2: no bonus"): seed 1's +3.0 bonus for the DON!! −2 on every turn made the Pirate open each turn with it and keep its DON!! near 4; bonus removed and the seed now checks the ability is used after spending DON!!. 40-game sweep: 1 → 19 wins of 40, seed 3 45/48. Franky's biases (19 to 21 of 40 on, 26 off): **fixed 2026-11-30** (DECISIONS "Franky's DON!! −1 and OP18-034"): seed 1's bonus and seed 2's "Stage first" removed, both seeds corrected; 50 → 81 wins of 120.
- **Board input rule, slice 2** (owner's rule 2026-11-30, board.md PD-9; after the owner has tried slice 1's attack flow): Block and Activate on the action bar with Confirm; Counter as tap-to-stage with the running total and Confirm counter / Take the hit on the attacked card, and Event [Counter] cards tappable on the board; effect targets from the resolving card (tap or a drawn line, Confirm on it); drag a lit card to the trash for a trash pick (the pick decision must say its destination; reproduce the tutorial lesson where the owner met it); the Trigger card with Use Trigger / Add to hand and a drag to the hand; Give DON!! count stepper on the bar; a "Not yet" for an illegal drag in the tutorial; tutorial prompts t2, t3, t5, t6, t7 and the panel copy reworded; a shared e2e drag helper and tutorial runs by drag. Known nit from slice 1: on a front-row Character the bar covers the midline phase strip while the card is selected.
- Franky (OP18-021) seed 3 (a searcher on T1 or T2) is never tallied: `plan-tally-g4.ts` counts it only on turns where the Leader's Stage play is not on offer, and Franky's hand nearly always holds a Stage by then (0 counts in 240 games, 2026-11-30). Either judge it on every T1-T2 turn with a searcher in hand or drop it as a seed; the bias itself helps (removing it cost wins).
- Meta refresh 2026-11-28: three new top-12 archetypes have no guide or AI playbook and show "Guide pending" (`guidePending` in `docs/research/meta-lists.json`): OP09-042 Buggy, OP18-060 Saint Gunko, ST10-002 Monkey.D.Luffy (block 2, held). Their lists and the refreshed others name 11 unscripted cards: EB01-061, OP05-067, OP05-119, OP06-018, OP07-056, OP08-067, OP14-103, P-046, P-084, P-107, ST10-002. Writing a guide means removing the flag (`app/test/meta-guides.test.ts` checks they agree). The pinned fixture (`ai/test/fixtures/meta-lists.pinned.json`) was not refreshed. (Franky's entry in it was updated 2026-11-28 with the Pudding list; the rest was not.)
- ~~The same refresh found Franky OP18-021's first top-8 list (2nd, [OP18] ChinoizeCup #141 WEDNESDAY, 2026-11-25), which runs Charlotte Pudding OP08-067 (block 2, unscripted). Scripting OP08-067 lets Track C replace the current hand-picked sources (28th place) with that far stronger list. The three playable lists are kept by hand until then.~~ **Done 2026-11-28:** Franky's lists are now the 2nd (5-1 of 78, #141, with Pudding), the 14th (4-2, #141) and the 28th (4-3, #136); the live file and the pinned fixture both carry them.

## 17. M11 Track D carries (interface revision, 2026-11-28)

- ~~**Touch drag.**~~ Built 2026-12-07 (DECISIONS "The drag reworked for feel, and by finger"): tap selects, a 450 ms hold is a long press, 8 px of movement drags. The long-press preview was built the same day (slice B).
- **Hand reordering by drag** (`board.md` revision 2 listed it) is not built.
- **Hands-on table carries (2026-12-07, board.md §4.3a):** hotseat (each seat's steps behind the hand-off veil); the tutorial and drills; shuffling and the mulligan's put-back by hand; a resolved [Trigger] card to the trash (it is not drawn on the board while it resolves); a return to the DON!! deck is a click only (no drag to the DON!! deck); the given-DON!! split of a "DON!! −" is inferred from the counts when an action holds more than one return. The setting is not in the data export (no cosmetic setting is).
- ~~**The stacked portrait board**~~ Built 2026-12-08 (DECISIONS "The stacked portrait board"). Left: the rail's bottom edge sits under the iPad's rounded screen corner and home indicator (no safe-area inset; the End turn button's corner is cut, as in landscape); the hand still peeks at 0.3 in portrait, where a full hand would cost the rail about 90 px.
- **iPad checks not done by hand (2026-12-07):** the app added to the Home Screen (the meta is in; not opened from the Home Screen in the Simulator); the iPad (A16) and mini Simulators (their sizes are in `layout.test.ts`, not booted); Split View widths under 968 get the gate.
- **Drag in hotseat and in the tutorial has no e2e of its own** (review R10; the shared e2e drag helper exists since 2026-12-07, `app/e2e/support/drag.ts`). The drag reads the same filtered legal actions as the click path and `ctl.act` refuses anything else; a test per mode would pin that.
- **Face-up Life in "Art window" on the playmat:** the Life column's cards are portrait, so the name plate of a long name ellipsises there (it was sized for the landscape box). Full card shows no name plate by design.
- **The shortcut sheet still says "Inspect the focused card"** for `I`; it opens the detail view. Wording only.
- **1366×768 laptops with browser chrome (about 1366×650)** are below the board's supported size in both arrangements (rows: 74 px cards without the short-window profile, which starts under 650 px). This predates M11 (`computeRows`), found while probing sizes; the profile's 650 px line should probably move up.
- **Owner checks still open for this track:** the live result at the owner's own window size; whether tags at 12 px read well in play; the opponent's DON!! deck and Trash at 70%.

## 18. Training decks carries (2026-11-30)

- The mulligan trainer draws its hands from the archetype's tournament lists. Items drawn from the owner's exact lists need the lists added as a `ListSet` in `ai/src/search/drills/mulligan.ts` and the bank regenerated; the same holds for the board drills' decklists.
- The Franky playbook (`ai/playbooks/OP18-021.json`) was tuned on the tournament lists. Cards only the training lists run (Trafalgar Law OP09-069, Sanji OP07-064, Nami PRB02-012, Sanji & Pudding EB02-035, Monkey.D.Luffy EB02-061) have no `cardValue` or seed; the Luffy playbook does not know Mamaragan-era lines without OP-18 cards. Matters when the AI plays these lists (as the opponent), not when the owner does.
- Matchup plans are per archetype, written for tournament lists; the Train page flags plan cards a list cut (Shanks OP17-022, Charlotte Pudding OP08-067). Plans written for the owner's lists would replace those lines.
- Buggy OP09-042, Saint Gunko OP18-060 and ST10-002 have no guide, so no plan row and no playbook ("No guide yet" on the Train page).
- Progress shows win rates by Leader name; a by-matchup table (deck id against opponent archetype) could reuse `train/model.ts` `records`.
- The Train page has no visual baseline and is reached from Decks, Learn and Setup only (no header entry).

## 19. Board input, slice 2 carries (2026-11-30)

- The trash drag reads the engine's prompt text ("trash") to know where a pick goes. A `destination` field on `Decision` (a projection, no rules change) would replace that.
- No "Not yet" feedback when a drag is refused in the tutorial; no shared e2e `drag()` helper (three specs carry their own).
- A choice whose source is not a card of yours on the board (an Event, an opponent's effect, looked-at cards) has no card bar; the panel is its only place.
- The defence bar sits above the attacked card and can cover the card in front of it, like the Main-phase bar.

## 20. Effects carries (2026-11-30)

- The browser suite is slower with effects on (about 11.5 min locally, from 6.5): presses wait for entry animations. Watch CI time; a test-only "effects off" default would hide real behaviour, so it was not added.
- Not built: sound, card travel between zones, foil by printed finish (the data has rarity only), per-effect settings, effects on Meta, Decks and Learn beyond the title rise and button press.
- `docs/benchmarks.md`'s frame measurement was not re-run with effects on.
- visual-system.md still says "no gloss"; DECISIONS 2026-11-30 limits that to chrome. The document should be revised when the look settles.

## 21. Spread, DON!! and hand carries (2026-12-02)

- board.md §3.1 and §3.2 (the coordinate tables) still carry the 80 x 112 and 119 x 166 numbers; `app/test/layout.test.ts` has the new ones. Rewrite the tables when the layout settles.
- The rows arrangement (windows shorter than 720 px) keeps small DON!! tokens and a flat hand. The playmat now needs 720 px of height for 76 px cards; consider a lower floor.
- The spread is not used for choices among cards on the board or in the hand, or for the trash viewer.
- A spread of more than 20 cards (a large trash) uses three rows of small overlapped cards; a scrolling or paged spread would read better.
- The opponent's DON!! cards are cut off by their short row; the owner has not seen it yet.
- ~~The Perf workflow failed on 56682a3b: Lighthouse performance on `/cards` read 82 against a bound of 85.~~ Found and fixed 2026-12-04 (DECISIONS "`/cards` on the hosted runners"): the main thread was waiting for the compositor to decode a screen of scans, one frame per scan. Left over from that work:
  - The first render of the card grid is now the longest work on `/cards` (about 35 ms of React and 25 ms of layout on a 46.7 ms hosted runner). Rendering the first rows before the rest would shorten it.
  - Board cards and the preview keep their foil layer once drawn (the arrival sweep needs it), and with motion reduced every foil card keeps its still sheen: a blend layer each. Few cards, so not measured as a cost; revisit if a board frame line moves.
  - A visual screen sits at the edge of its tolerance for a reason unrelated to card faces: the opponent's card backs at the top edge (a stylesheet background) are scaled in one of two ways from run to run, 0.1994% of a 720p screen against the 0.2% allowed (`08-study` in a render of `main`, `03-coach-lethal` in one of this branch; `07-board-defend` at 1080p, 0.07%, in both renders of this branch). Make that image's scaling deterministic before it fails a nightly.
  - Lighthouse's own benchmark index separated two runners that the arithmetic benchmark called equal (DECISIONS). If calibrated nights still disagree by more than a few points, average the two benchmarks or time the host between routes.
- **Bug, older than the Perf work (found 2026-12-04, not fixed):** "Retry" on the card browser's "Some card images didn't load" line, and the browser coming back online, hide every scan that had already loaded. `retryArt` bumps the epoch, `useArt` starts each face again as not loaded, and a scan whose `<img>` is still on the page with the same address never fires `load` again, so the face stays at `data-art="loading"` with its image at opacity 0 until the tile is scrolled away and back. Measured on the original `useArt` and on the new one: 56 of 56 tiles go from `image` to `loading` after an `online` event. Fix in `useArt`: keep `loaded` across a retry when the source in use has not changed (or put the epoch in the image's key), with a test.
- ~~The Play route bundle is at 214.0 KB gz against a cap of 215 (`scripts/bundle-budget.ts`): the next feature on the game route will not fit. Split something out of the route (the review flow is 13.4 KB of it) or decide the cap again before that work starts.~~ Done 2026-12-04 with the deck names: the post-game review is fetched when a game ends, and Play is 197.7 KB (DECISIONS "Deck names say what a list is built for").

## 22. Deck names and preview carries (2026-12-04)

- **Names from a one-of.** A list whose only card of its own is a single copy is named for it ("Tony Tony.Chopper package"). A floor of two copies, or "Variant" when nothing stands out, would read better.
- **Role patterns** (`roleOf`, `cards/src/builds.ts`) were checked against the cards today's lists differ by. A wider check against the pool would find misses (a removal Event worded another way).
- **Choose from the preview.** `DeckPreview` takes `onChoose`, but no page uses it: Setup still picks by two dropdowns. A picker that shows decks as tiles with Leader art (flows F3a) would use it.
- **No visual baseline** for the preview dialog.

## 23. Main deck and matchup training carries (2026-12-04)

- **Keep rule by matchup.** The matchup page shows the deck's one keep rule. A sourced Franky guide, or measured games, would let it say what changes against, say, Rocks.
- **Board drills by matchup.** `vs=<Leader>` filters the bank, but the bank holds few positions per pair, so many matchups have none. The page says "when the bank has any"; a count beside each link, or positions generated per matchup, would be better.
- **Notes for the other lists.** `LIST_NOTES` covers Franky · Standard and Franky · Sanji & Pudding tech only.
- **Results behind the plans.** Every Franky plan is reasoning from card text. `/train` records the owner's games; a plan could cite that record once there are enough.
- **Setup still says nothing about the main deck** beyond opening with it (no "your main deck" label on the picker).
- Done from §18: the by-matchup table on Progress; mulligan hands from the exact lists (dealt in the browser, not a bank).

## 24. Sealed event carries (2026-12-04)

- **AI strength in sealed is unmeasured.** The deck builder's card values and the search's weights were set for constructed. A gate like the constructed one (a few hundred sealed games per tier, fresh seeds) would say whether Warlord beats Pirate here, and whether the builder's curve is right.
- **The events are not in the data export** (`optcg.sealed.v1` is localStorage, like saved decks). Export and import them with the rest, or move them to the progress store.
- **Round clock and time-out tiebreakers** (Floor Rules: 35 minutes, then 3 turns, then Life, deck, Characters).
- **Other sets.** A set needs its pack file (`cards/data/packs/<SET>.json`); the route, the AI prior (`SEALED_SET`) and the copy assume OP-18.
- ~~**Alternate-art pulls** need alternate printings in the data.~~ Done 2026-12-15. Not modelled: Specials that reprint other sets' cards, and DON!! cards.
- **The opponent's Leader reads "Monkey.D.Luffy" on the board**, as the player's does; the panel uses the opponent's event name.
- **P-800** shows 4 Life (as first printed; the errata makes it 5). It is not used; an override would need a citable source.
- ~~**OP18-117 Buster Call** is a dead card in a sealed deck~~ built 2026-12-05; with the six-colour Leader it resolves (that Leader counts as [Spandam]). Was: until engine wave G7.
- **Draft**, which the tournament rules also allow (pods of four).

## 25. Found while publishing the 2026-12-04 slices

- **The action bar beside a lifted hand card at 1280x720.** With the hand peeking at 0.3, a selected hand card's top is about 40 px under the Leader, so the bar has no room above it when the Leader is lit and goes to the card's side (by design: above, else below, else beside). The test for it accepted only above or below and failed CI twice; it now accepts beside too. Whether beside reads well is the owner's to judge; more room above (a taller lift, or the bar over the cost area) would keep it above.
- **`usability-s2.spec.ts` 2.3 (the hint names "2000 of counters")** was flaky once on CI at 1080p (run for 4f4623e6) and under load locally; not investigated.
- **Fixed 2026-12-05: a large hand slid under the "Spread hand" button** (a bug from the 2026-12-02 hand work). With about nine or more cards the leftmost hand card sat under the button, which took the press meant for the card; two full-game tests timed out on it under load and once on CI. The hand now starts to the right of the button (`handLeft` in `Board.tsx`; `spread.spec.ts` "a large hand stays clear").
- **`tutorial-keyboard.spec.ts` "the eight steps from the keyboard"** fails under a loaded local run and passes alone and on CI; not investigated.

## 26. Board lessons and combos carries (2026-12-05)

- **Lessons for the other decks.** `lines/index.ts` is keyed by archetype and holds Franky only. The Luffy (Green/Purple) training list has none.
- **No lesson for The Franky Family's −3000 or Mini-Merry.** Both are combos in the coach tab with no board lesson.
- **The Sanji lists have no lesson of their own cards** (Sanji OP07-064 as a second Blocker, Sanji & Pudding with Thousand Sunny). The six lessons use the Standard list; the Zambai lesson says so on a list without him.
- **The card preview can cover the lesson card** while a card is selected at 1280x720, as it does in the tutorial. The current step is then hidden until the card is put down.
- **Combo checks are one-sided.** "Ready" means the engine offers the first move; nothing weighs what the opponent can do back, or whether the combo is the best use of the turn. The hint is still the place for that.
- **The Combos tab has no link to the lesson** that teaches a combo (a game is in progress); the Train page has the links.
- **Lessons and the marks setting are not in the data export** (`optcg.lines.v1`; the setting is in the coach profile, which is).

## 27. Hard matchups carries (2026-12-05)

- **Two board lessons per hard matchup** (Rocks, Spandam, Saint Gunko): part 2 of the plan the owner saw, not built. Spandam's are "the hit on their Leader goes last" and "the turn after Buster Call".
- **The coach's "against this deck" watch:** part 3, not built. What their next turn threatens at their DON!! count, and what to hold.
- **No guide or playbook for Spandam or Saint Gunko.** The AI plays each from its list; the Franky plans against them are reasoning from card text.
- **Zoro & Sogeking OP18-027 and Monkey.D.Luffy PRB02-005** are four-ofs in both winning Japanese Franky lists the owner linked and are in none of the training lists. Untested here.
- **P-084 Buggy** (one Buggy list) does not play.
- **The Spandam list is Bandai's recommended deck,** not a tournament list. The 5-2 ChinoizeCup list the Thornberry article describes was not readable from the page.
- ~~Why the AI's Spandam beats almost everything~~ investigated 2026-12-05 (DECISIONS; `docs/research/franky-hard-matchups.md`): no card error; the AI's prior did not know the list (fixed); the rest is Triggers taking two or three of the attacker's Characters a game.
- **The AI does not play around Life Triggers.** It attacks the Leader every turn into face-up removal Triggers and never orders its attacks so the Leader hit is last. Against Spandam every deck but Sabo wins about one game in five. A playbook rule for Trigger decks, then the batches again.
- **No Franky list tested does better against the AI's Spandam** (five lists at Pirate, 18 to 24 wins of 100; Standard and two more at Warlord on both sides, 22% to 27% of about 60); the tech list is 17 games worse against Saint Gunko. The list is not the lever in the AI's hands.
- **The AI as Spandam was never tuned:** when it casts Buster Call, and how it stacks Life, come from the general search.

## 28. From the owner's sealed games (2026-12-05)

- **Built 2026-12-06: watch mode** (`/watch`; DECISIONS 2026-12-06). Carries in §29.
- **The quick policy still makes attacks that cannot win in simulation** (`finisher` in `ai/src/search/sim.ts`): the searching tiers play positions forward with it. Fixing it changes every search result; measure before and after with the strength gates.
- **A scenario from an address with no decklist for the AI** makes Pirate and Warlord fall back to the Rookie policy with no word on screen (`onFallback`). Real games carry the deck; a note on the board when the fallback is used would make it visible.
- **The preview in a tall decision can cover your Life or DON!! area** while you point at a card. It moves away when the pointer leaves.
- **board.md PD-9 and §3.12** still say a card's actions are never in its preview and that a hover preview stays closed in a tall decision; DECISIONS 2026-12-05 replaces both.
- **The manual screen-reader script §11.3 (scenario `a11y-m3`, seed 11)** expected Rookie's turn 4 to attack with King, then twice for no damage, then with its Leader. Rookie no longer makes the two attacks for no damage, so steps 9 to 11 need walking again, with a seed that gives the King attack and the Leader hit (seed 9 does when the turn is ended at once).
- **The AI's Spandam hardly uses its Leader** (its Life ability in 20 of 500 games) and casts Buster Call when it is not worth it (Franky wins 45% of those games, twice its usual rate). It has no playbook; one would make it a fairer sparring partner (`docs/research/franky-hard-matchups.md` §7).

## 29. Watch mode carries (2026-12-06)

- **The alternatives the AI weighed** (its top few moves and their values) are not shown: the worker posts only the chosen move (protocol, review M5a-15). A debug answer for watch mode only would show them.
- **Open a downloaded game file at a flagged move:** the file holds the record; a loader (`/watch?file`, or a test helper that rebuilds the position and asks the AI again) would make a flag a test case in one step.
- **No rewind in watch mode;** Watch it again replays the seed from the start.
- **The other side's hand is a text list** in the panel, without the card preview.

## 30. Engine gaps from the Q&A audit (2026-12-06)

All 29 were fixed on 2026-12-07 (DECISIONS 2026-12-07); for the two where Bandai's Q&A and the rules or card text disagree (OP16-048 Q31, OP16-081 Q43) the owner chose the Q&A.

- **A prompt for each of two picks:** OP18-051's "cost 5 or less" and "cost 6 or less" picks read the same on screen ("Choose up to 1 of Characters"); `Selector` has no prompt.
- **The Pirate AI plays OP18-051 badly:** it takes the first candidate in each pick, so it bottom-decks its own Mr.4 and leaves the opponent's cost 6 Character.
- **Card data to recheck:** the OP-14 Q&A describes OP13-091 Marcus Mars and OP13-084 Ju Peter differently from our data (qa_op14_eb04 Q5).
- **651 rulings wait on unscripted cards;** the ledger check flags each when its card is scripted.


## 31. Every-card project carries (2026-12-18)

- **The board does not show a revealed opponent hand** (review m6b-OP-07 R3, severity 2): OP07-090 Morgans makes the opponent reveal their hand; the engine's view lists the cards in `view.known`, but the app shows them only in the log. Needs Play-route room: the AI-data split (about 43 KB gzip, DECISIONS 2026-12-18 "217 KB") first.
- **Validator nits** (review m6b-OP-07 R5, R6): a rest cost with `owner: 'any'` passes validation (no script uses it); OP07-029 uses `typeIncludes`; OP07-075 and OP07-076 differ in `costOptional`.

## 32. Friend play carries (2026-12-23)

- **One group, and nobody can be removed alone:** the only way to put someone out is a new link for everyone. Names are not protected either: whoever has the link can join under any name, also one that is taken (that is how a second device joins).
- **Friend games stop when the server's deploy fails after a rules or card change,** since the new site and the old server do not play together. The runbook says what to do. If it happens more than once: let the site's deploy wait for the server's.
- **An older commit can go live over a newer one** (older than friend play): if CI for the older one finishes later, Deploy puts the older site online, and now the older server with it. The next push puts it right.
- **A review that analyzed nothing says "Analyzed: no flags found":** a game from an older version can be read but not analyzed, and its status line (`statusLine`, `ReviewFlow.tsx`) says this all the same. Older than friend play, and the same for games against the AI. It should say that the game was not analyzed.
- **"Reload" during a release can come too early:** for some minutes the page says "Update to keep playing" again. A sentence that says to wait would help.
- **The names stay on the server after the site stops offering friend play,** until the server is deleted. A group without a visit could delete itself.
- **Without JavaScript the page looks empty:** the `noscript` line stands under the app's empty, full-height root, one screen down. So since before friend play.
- **Free limits:** about 40 very long games a day, set by the rows written (`docs/runbooks/friend-play.md`). Fewer rows for each move, if it is ever reached.
