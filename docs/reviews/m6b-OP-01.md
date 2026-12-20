# M6b review: OP-01 "Romance Dawn" (scripts, overrides and vanillas) and engine wave G1 to G3

**Reviewer:** independent adversarial review (subagent), runbook `docs/runbooks/new-set.md` step f. Brief: find what is wrong; no stake in the scripts. Effort went to the card data against the official list (the source every script rests on), the six open items, the hidden-information paths of the wave and the gates.
**Build reviewed:** `cards/OP-01` at `4fc76c85` (everything in `git diff main...cards/OP-01`): the scripts in `cards/effects/OP-01/`, the overrides in `cards/overrides/OP01-*.json` (12 audit data fixes, keyword overrides), the engine wave G1 to G3 (`docs/research/m6b-wave-op01.md`, `engine/test/cards/op01-wave/`, 13 planted tests), the `DECK_RULES` entry for OP01-075, author tests `engine/test/cards/OP01-*`, independent tests and `DISAGREEMENTS-OP-01-g1..g5.md` (0 disagreements in all five), the ledger `docs/research/qa-audit/qa_op01.json` (100 rows, all `tested`), the readings (`docs/research/OP-01-scripting-g1..g5.md`, 3 new OPEN-QUESTIONS rows), the stand-in test edits and the Play route cap. No script, override or engine file was changed.

**Rule:** severity 4 = crash, hidden-information leak or wrong game result; 3 = a card does something different from its text or ruling, or the batch cannot merge as is (blocks the merge); 2 = minor, edge or test gap; 1 = nit.

**Verdict: FAIL.** Two severity 3, both card data the batch marked `verified: true` that the official list (cached `.cache/m1/official/569101.json`) and Limitless contradict: R1 OP01-087 Officer Agents plays "{Baroque Works} type **Character** card", not any card (our text drops "Character" and the script allows a Stage); R2 OP01-034 Inuarashi carries a {Former Whitebeard Pirates} type it does not have. Four severity 2 (R3 the 29 group readings never reached OPEN-QUESTIONS, as in OP-02; R4 the OP07-083 "control" no longer controls anything; R5 DISAGREEMENTS notes record PDF misreads and a stale registry as facts; R6 two weak independent tests) and two severity 1 (R7 a wrong Q&A number in OP01-102; R8 the quoted-type reading cites the wrong ground). The rest of the scripts match the official text and every Q&A row; the wave is right and ENGINE_VERSION 0.5.23 is right to stay. No crash, leak, invariant or replay failure in 800 random OP-01 games; `leaks`, `skeleton-diff` and `projection` pass on OP-01 decks. `npm run typecheck`, `npm run lint` and `npm run build` pass: Play 210.1 KB gzipped, cap 217 KB.

## Method

1. Dumped every script beside `cards/data/sets/OP-01.json` (one line per card, labels and ids stripped) and compared each clause: owners, targets, "up to" against exact, costs and their optionality, cost and power boundaries, durations, Once Per Turn, [Your Turn] / [Opponent's Turn], an "if" after or without a colon, "Then", [Trigger]s, the quoted types.
2. Compared `cards/data` field by field (name, category, colours, cost or Life, power, counter, attribute, types, effect and trigger text, normalising `{X}` to `"X"` and the circled cost digits) with the official card list for series 569101 as cached by M1 (`.cache/m1/official/569101.json`, fetched with the `?261016` image stamp), and checked the two mismatches found on Limitless (`onepiece.limitlesstcg.com/cards/OP01-034`, `/OP01-087`, read 2026-12-19). Keywords ([Blocker], [Rush], [Banish], [Double Attack]) were derived from the official text and compared with every card's `keywords`: all agree, and so do the Baroque Works names, the [Trigger] errata of OP01-029, -087, -088, -116 and the text fixes of OP01-002, -003, -049, -080 and -086.
3. Read the official Q&A (`.cache/qa-audit/qa_op01.txt`, each card's header line after its questions) against each script and the ledger; checked that every ledger row's named test exists (100 of 100).
4. Read the wave diff (`cards/src/{dsl,dsl-validate}.ts`; `engine/src/effects/run.ts` `select` and `move`; `engine/src/defs.ts`) and judged ENGINE_VERSION against the shapes the validator refused before.
5. Compared every OP-01 card whose text matches a card scripted in another set (OP01-006 / OP04-015; OP01-016 / EB02-017; OP01-021 / OP02-014; OP01-073 / OP05-055; OP01-077 / EB03-023, P-049; OP01-080 / OP04-049; OP01-075 / OP08-072, OP18-093): the encodings agree. Checked the quoted and "including" {Baroque Works} scripts of every set (EB01-027 and OP14-091 use `typeIncludes` for "a type including", OP-01 the exact `type`).
6. Probes as committed tests in `engine/test/cards/review-op01/probes.test.ts` (8 tests, 2 `it.fails` that record R1 and R2 and flip when the data is fixed).
7. Random games with OP-01 forced in: new `engine/test/support/op01-decks.ts` (every Leader of the set; Kaido decks run 4 each of OP01-063, -098, -105, -116 and -099; King decks OP01-093, -101, -102, -114, -118; Crocodile decks the six {Baroque Works} cards; Doflamingo decks OP01-067, -069, -070, -073, -074 and 8 Pacifista; Oden, Law, Zoro and Luffy decks their questioned cards) and the committed `engine/test/property/op01-games.test.ts`. The review ran 800 games: 160,070 actions, 635 won on damage, 165 decked out, none capped; 303,846 listed actions reduced and 1,252,727 unlisted ones threw. Temporary wrappers (deleted) mocked `standardDecksFor` and `extraDecksFor` (and, for `projection`, which reads `metaDecks`, that too) to OP-01 decks and ran `leaks`, `skeleton-diff` and `projection` unchanged with `ENGINE_GAMES=2000`: 12 of 12 pass.
8. `npm run typecheck`, `npm run lint` (eslint and prettier), `npm run build`; the OP-01, wave, QA and rules tests at the head (see Results).

## Findings

### R1 (3) OP01-087 Officer Agents plays a {Baroque Works} Character card, not any card

- Official list and Limitless: "[Counter] Play up to 1 {Baroque Works} type Character card with a cost of 3 or less from your hand." `cards/data` (optcgapi) reads "type card", the override marks it `verified: true`, and the script, following reading R15 ("card" means a Character or Stage), filters `category: ['Character', 'Stage']`.
- No {Baroque Works} Stage exists today, so no game differs yet; but the text the player sees is wrong, the reading was taken on a wording the card does not have, and a future {Baroque Works} Stage would be playable.
- **Fix:** an `effectText` override with the official wording (source the official list), the script's filter `category: ['Character']`, the g4 reading (R15) and its OPEN-QUESTIONS row withdrawn, and the probe's `it.fails` flipped to `it`.

### R2 (3) OP01-034 Inuarashi has no {Former Whitebeard Pirates} type

- Official list and Limitless: Minks/Land of Wano/The Akazaya Nine. `cards/data` (and `main`) add {Former Whitebeard Pirates}; the override `OP01-034.json` is `verified: true` (cross-checked on Limitless the same day) without a `types` fix.
- 51 scripts in other sets read {Former Whitebeard Pirates} or "a type including Whitebeard Pirates" (OP-08, OP-13, OP-16, OP-17, ST-22 and others): each of them would wrongly count, search or play Inuarashi. (Izo OP01-033, the other Akazaya with that type, is right.)
- **Fix:** a `types` override `["Minks", "Land of Wano", "The Akazaya Nine"]` (source the official list), `npm run cards:update` from the cached data, and the probe's `it.fails` flipped to `it`.

### R3 (2) The 29 group readings are not in OPEN-QUESTIONS "Readings taken"

- `docs/OPEN-QUESTIONS.md` gains only the wave's 3 rows (OP01-063, OP01-063/-105, OP01-098). The "Readings taken" tables of `OP-01-scripting-g1..g5.md` hold 29 more: g1 6 (OP01-002, -003, -061, -062, -008/-013, -013), g2 6 (-020, -026, -024, -029, -032, -042), g3 7 (-047, -051, -057, -058, -059, -067, -068), g4 7 (the quoted types, -086, -087, -078, -095, -096, -085), g5 3 (-099, -112, -111). The OP-02 review raised the same gap (its R2). Each reading was checked here and is sound, except g4's OP01-087 row (R1) and the ground of g4's quoted-type row (R8).
- **Fix:** copy the 29 rows (28 after R1) into OPEN-QUESTIONS "Readings taken".

### R4 (2) The OP07-083 independent "control" no longer controls anything

- `engine/test/independent/cards/OP07-083.test.ts` "control: without activating, the same attack offers the opponent the [Trigger]" now strips OP01-104 Speed's abilities, so its [Trigger] is unscripted and never offered; the test asserts only that Life went from 4 to 3, which holds with or without a [Trigger]. The [Banish] test above it relies on this control to show that the [Trigger] was suppressed by [Banish] and not missing.
- The probe "OP07-083 control with the real OP01-104 [Trigger]" shows that the real Speed is offered on the same kind of hit.
- **Fix:** drop the `withAbilities(..., 'OP01-104', [])` line and assert `decision` is `{ kind: 'trigger', player: 'p2' }` after `noDefence`.

### R5 (2) DISAGREEMENTS notes record PDF misreads and a stale registry as facts

- **g4:** "Several Q&A entries for OP01-077, 080, 084, 086, 087 describe other wording than the card text ... (for example an [On K.O.] on Perona)". Read with the header after its questions, every one belongs to the next card: Q63 ([On K.O.] draw is mandatory) is OP01-080's; Q64/Q65 (a {Baroque Works} Event of any colour; none found) OP01-084's; Q66 (played on the opponent's turn: "at the end of that turn") OP01-085's; Q67 ([Counter] or [Trigger] returns your own Character) OP01-086's; Q69 (a Character played by the [Counter] cannot block) OP01-087's; the "look at 3" question OP01-088's. The ledger already attributes them right.
- **g5:** "rows for OP01-108, 109, 112 and 116 to 119 sit under neighbouring card ids (the PDF columns are shifted)": the same layout, not a shift; the ledger rows Q88 to Q98 are right.
- **g1:** "Q&A numbers in the ledger are offset from the question text in a few places": they are not (100 of 100 rows checked).
- **g2, g3:** the stale `index.ts` / `registry.ts` notes; at the head `npm run cards:effects-index` changes nothing.
- **Fix:** a "Resolved (fix round)" section in each of the five files with these causes.

### R6 (2) Two weak independent tests

- `OP01-118.test.ts` "with only 1 DON!! on the field after its cost the DON!! -2 cannot be paid" accepts either an unusable Event or a usable one with no effect, and "with exactly 2 DON!! on the field after its cost 1" starts with 3 active DON!! (3 on the field after the cost), so the boundary is not tested. The engine is right (probe: with 1 DON!! "yes" is illegal; with 2, one rested by the cost, it pays; 1 active and 1 rested also pay).
- `OP01-099.test.ts` (independent) covers only the owner's {Kurozumi Clan} Characters (g5 says so); the author test covers the opponent's, and the probe adds the reverse (the opponent's Semimaru protects yours).
- **Fix:** OP01-118: assert `isLegal({ type: 'optional', accept: true })` is false at 1 DON!!, and use `active: 2` for the boundary. OP01-099: one test on the opponent's side.

### R7 (1) OP01-102 Jack cites "QA-OP01 Q85" for "the opponent chooses the card to trash"

- Q85 is OP01-105 Bao Huang's (chosen face-down; the ledger agrees). Jack's only row is Q84. The owner-chooses ruling is Q93 (OP01-114 X.Drake, the same wording).
- **Fix:** "QA-OP01 Q93 (OP01-114, same wording): the opponent chooses the card to trash" in the script's `rulings`.

### R8 (1) The quoted-type reading cites the wrong ground

- g4's row says the quoted `"Baroque Works" type` is the exact type because of "OP09-002's reading". CR 2-4-3-1 says the opposite of a quoted type in isolation ("a type containing the text in the quotation marks"); the reading is right only because the official list now prints these cards with braces, `{Baroque Works}` (CR 2-4-3), and `cards/data` keeps the old print's quotes.
- **Fix:** the reading (in g4 and in its OPEN-QUESTIONS row) cites the official list's `{Baroque Works}`, and CR 2-4-3 against 2-4-3-1.

## The six items

| Item | Verdict |
| --- | --- |
| `"Baroque Works" type` (OP01-079, -083, -084, -085, -087, -090): exact or "includes" | **Exact `type`, as scripted.** The official list prints all six with `{Baroque Works}` (CR 2-4-3, the exact type); quotes in the CR mean "containing" (2-4-3-1) but appear here only because `cards/data` keeps the original print. {Former Baroque Works} does not count (OP01-090's test). Consistent with OP02-030, -036, -041, and with EB01-027 and OP14-091 using `typeIncludes` for "a type including". The ground is misquoted (R8) |
| Q&A for OP01-077, -080, -084, -086, -087 with "other wording" | **Misfiled by the reader, not errata.** With each header after its questions every row matches its card (R5 lists them); the ledger is right. The one real wording gap on these cards, OP01-087's "Character card", comes from the official list, not the Q&A (R1) |
| OP01-093 "how many DON!! (0 or 1)" after its cost | **Right.** The text says "up to 1"; QA-OP01 Q91 (OP01-113, same wording) confirms the DON!! may be left in the deck, and OP01-106, -113, -115, -118, -119 ask the same. Probe: choosing 0 leaves the DON!! deck as it was; with an empty DON!! deck nothing is asked (Q75 test) |
| OP01-099: whose Kurozumi Clan Characters | **Both players', as scripted.** The text qualifies only Semimaru ("other than your [Kurozumi Semimaru]") and an unqualified "Characters" covers both sides, as OP01-094's "all Characters"; no Q&A row exists. An opposing Semimaru is protected by yours, and yours by theirs (probe). Logged as a reading (g5), not yet in OPEN-QUESTIONS (R3) |
| OP01-118 with 1 DON!! after its cost | **Right.** The DON!! −2 counts every DON!! on the field, rested ones included: with 1 "yes" is not legal and nothing happens; with 2 (one rested by the Event's cost) it pays and draws. The independent test does not pin it (R6) |
| G2: revealed cards shown to both, known to the controller only | **No leak.** `leaks` (indistinguishability of views, skeletons and `autoSkip` under permutations of hidden cards; projected events equal up to the first reveal; handle linkage) passes on OP-01 decks at `ENGINE_GAMES=2000` with Arlong and Bao Huang four-ofs in every Kaido deck; `skeleton-diff` and `projection` too. Probe: each player gets the same two `CardRevealed` events and no other event names a card of that hand. The id-order sort hides the hand order; two copies of one card tie on the instance id, which tells nothing about the cards |

## The wave

| Gap | What | Verdict |
| --- | --- | --- |
| G1 deck search to hand | `move` from `deck` to `hand`, `reveal` required, owner `you`, `upTo`; the matches shown to the controller alone, asked with no match; the card taken `CardRevealed` (`from: 'deck'`, `search`) and moved `revealed`; `shuffleDeck` a separate step | **Right.** OP01-098 tests (only SMILE offered; shown to both; none in deck; declined; the deck shuffled every time). The validator keeps `reveal` on a deck selector to this move (a `play` from deck with `reveal` also validates and would reveal the card being played anyway: harmless) |
| G2 blind reveal from the opponent's hand | `select` with owner `opponent`, `blind`, `exactly`; one `CardRevealed` per card with `owner` the holder, card id order; `markKnown` for the controller; `bind` for the `if` | **Right.** Q50 to Q52, Q85 to Q87; the leak harness and the probe above |
| G3 Life top to the owner's deck bottom | `moveCard(..., 'deck', { position: 'bottom' })`, not revealed, no [Trigger]; "up to" asked; the Life-to-hand prohibition (G60) is not applied to it | **Right.** OP01-063 tests; neither player's projected move names the card; a `lifeRemoved` watcher fires once |

**ENGINE_VERSION 0.5.23 unchanged: agreed.** Every new runtime branch needs a shape the validator refused at `main` (a `deck` source of a `move`, `reveal` with owner `opponent`, a `lifeTop` move to a deck), and only OP01-063, -098 and -105 use them. `select`'s path for your own hand's `reveal` emits the same event as before. The 12 data fixes change the card-data hash of a record holding those cards, and the new scripts the per-game scripts hash, so neither is replayed live. The goldens pass at the head.

## Script versus card text

Every script compared; apart from R1, no mismatch in a cost, number, filter, owner, zone, duration, Once Per Turn, timing word or [Trigger]. Checked and right, among others:

- **Leaders.** 001 [DON!! x1] [Your Turn] +1000 to all your Characters (Q1, Q2); 002 exactly 5 at resolution, the return mandatory, "different colour" shares none; 003 up to 1 {Supernovas} or {Straw Hat Crew}, +1000 to the same card; 031 trash a {Land of Wano} card, up to 2 DON!! active; 060 [DON!! x2] (1), the revealed card stays on top when not played (Q43); 061 any K.O. of an opposing Character, [DON!! x1] read at the K.O. (Q44); 062 optional, hand read after the Event resolved, only a draw spends the turn (Q45 to Q48); 091 10 DON!! on the field, given ones included (Q74).
- **Costs and optionality.** "You may" costs: 008, 011, 013, 015, 020, 041, 047, 051, 059, 063, 064, 101; Event costs 055, 059 `costOptional`, 117 and 118 DON!! −X (declinable); (X) costs 002, 003, 041, 042, 060, 093; DON!! −X 094, 096, 097, 102, 108, 111, 112, 114.
- **Owners.** 070, 071, 086 (both parts), 089: either player's Character (Q55, Q56, Q67, Q73); 094 every Character but this one (Q77, Q78); 038's [On K.O.] the opponent picks blind (Q24); 102 and 114 the opponent picks its own card (Q93); 099 both players (item above).
- **Conditions and "if".** 039, 052, 078, 095 an effect `if` (no colon); 040, 042, 046, 079, 083, 085, 089, 094 the Leader read as the effect resolves (Q26, Q30, Q31, Q72, Q77); 044 and 050 the exact name, [Shachi & Penguin] not counted (Q99, Q100); 068 and 072 read continuously (Q57); 083 1000 per full pair of Events.
- **Timing.** 004 an Event activated by the opponent on your turn, not a [Trigger] (Q5); 019, 091, 109 [Opponent's Turn] / [Your Turn]; 024 a <Strike> Character in battle only (Q18); 051 the attack lock read at each declaration (Q35); 085 "until the end of your opponent's next turn", played on that turn: the end of that turn (Q66); 120 the [Blocker] lock read as [When Attacking] resolves (M6b-Q12).
- **Looks.** 073, 077 and 088 all to the top or all to the bottom (Q58, Q61, Q70), with 4 or fewer (2 or fewer) cards (Q59, Q62, Q71); 016, 030, 041, 084, 090 may take nothing (Q12, Q22, Q29, Q65); 116 plays a {SMILE} Character, its [On Play] fires (Q95, Q96).

## Data fixes, overrides and stand-ins

- **The 12 audit fixes** agree with the official list: the names Mr.1(Daz.Bonez), Mr.2.Bon.Kurei(Bentham), Mr.3(Galdino); the [Trigger]s of OP01-029, -087, -088 and -116; OP01-086's trigger wording; the text fixes on OP01-002, -003, -049 and -080 (and the types of OP01-018 and -019). The name fixes make OP01-085 count for OP16-040's [Mr.3(Galdino)], and the OP16-040 independent test now uses OP18-050 as the different name and adds a case for OP01-085: right.
- **Keywords:** every OP-01 card's `keywords` equals the keywords its official text opens with ([Blocker] on 014, 019, 039, 044, 047, 050, 073, 074, 075, 078, 079, 100, 111; [Rush] on 025, 120; [Banish] on 067; [Double Attack] and [Banish] on 121).
- **Missed:** R1 (OP01-087 "Character card") and R2 (OP01-034 types).
- **`DECK_RULES` OP01-075:** `anyNumberInDeck`, as OP08-072, OP16-042 and OP18-093 (the other cards with that sentence); 50 cards still required (Q60, the independent test).
- **Stand-in edits:** `zones-and-play` (OP01-026) and `damage-and-game-end` (OP01-037) strip the now-scripted card so it stands in as unscripted: right, they test E-D8 and nothing about the card. `qa_op12` Q36 strips OP01-030 the same way: right. OP07-083: R4.

## Ledger

`qa_op01.json` has 100 rows, all `tested`, numbered 1 to 100; every named test exists and passes. The attribution follows the PDF layout (header after its questions) throughout, including the rows the blind testers read as misplaced (R5). One script cites the wrong number (R7).

## Results

- `npm run typecheck`: pass. `npm run lint`: pass (eslint and prettier, at the head and with the review files).
- `npm run build`: pass. Play route 210.1 KB gzipped, cap 217.0 KB.
- The 349 OP-01 author, independent and wave files with `engine/test/qa`, `engine/test/rules` and the edited stand-ins: 3,313 tests pass.
- Full `vitest run`: started, stopped after 19 minutes unfinished (three other sessions' `vitest` runs shared the machine); CI on the branch settles it. The targeted run above covers every file the batch touched.
- Review tests: `engine/test/cards/review-op01/probes.test.ts` 8 pass, 2 expected fails (R1, R2); `engine/test/property/op01-games.test.ts` 2 pass (800 games at the review's count, 40 by default). Temporary `leaks`, `skeleton-diff` and `projection` wrappers on OP-01 decks at `ENGINE_GAMES=2000`: 12 of 12 pass (deleted).

## Fix round

Runbook step g, 2026-12-19. All eight findings fixed; no engine change, and the only script change is R1 (OP01-087) and R7 (a ruling string in OP01-102).

- **R1 (3) fixed.** `cards/overrides/OP01-087.json` gains a `textPatches` entry (`type card with` to `type Character card with`, source the official list, series 569101); `npm run cards:update --allow-script-changes` (the flag the diff gate requires for a scripted card whose text changes) wrote OP-01.json; the script's filter is `category: ['Character']`, its label and rulings follow the official wording, `textHash` is `0557e89e85c166`. New author test: a {Baroque Works} Stage (OP04-096 retyped inside the test, restored after) is not offered (it fails with `['Character', 'Stage']` in the filter). The g4 reading (R15) is withdrawn in `docs/research/OP-01-scripting-g4.md` and was not copied to OPEN-QUESTIONS. The probe's `it.fails` is now `it`.
- **R2 (3) fixed.** `cards/overrides/OP01-034.json` gains a `types` field fix (Land of Wano, Minks, The Akazaya Nine); `npm run cards:update` regenerated the data. The probe's `it.fails` is now `it`.
- **R3 (2) fixed.** 28 rows (29 less the withdrawn OP01-087) copied into OPEN-QUESTIONS "Readings taken", after the wave's OP-01 rows, in the layout of the earlier sets.
- **R4 (2) fixed.** The OP07-083 control keeps the real OP01-104 and asserts a `trigger` decision for p2.
- **R5 (2) fixed.** A "Resolved (fix round)" section in each of `DISAGREEMENTS-OP-01-g1..g5.md` gives the cause (header line after its questions; stale index notes).
- **R6 (2) fixed.** OP01-118: the 1-DON!! case asserts "yes" is not legal, and the boundary uses `active: 2`. OP01-099: a test that the opponent's {Kurozumi Clan} Character is protected by your Semimaru (it fails without Semimaru).
- **R7 (1) fixed.** OP01-102 cites Q93 (OP01-114, same wording).
- **R8 (1) fixed.** The quoted-type reading (g4 and its OPEN-QUESTIONS row) cites the official list's `{Baroque Works}` and CR 2-4-3 against 2-4-3-1.
