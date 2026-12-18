# Every English card plays fully: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** every English card released by 2026-12-18 plays fully in Standard and Extra Regulation, about 1,130 cards, shipped one set at a time.

**Architecture:** two small tooling changes first (the coverage report counts every English card; the random-game property also plays Extra Regulation decks). Then the existing new-set runbook (`docs/runbooks/new-set.md`, steps a to h) runs once per set in the order below. Each set is merged to `main`, pushed and deployed on its own.

**Tech stack:** TypeScript, Vitest, the card DSL (`cards/src/dsl.ts`), the engine's effect runtime (`engine/src/effects/`, `engine/src/ops/`).

**Spec:** `docs/superpowers/specs/2026-12-18-every-card-design.md`. Read it with this plan.

## Global constraints

- Cutoff: English cards released by **2026-12-18**. Japanese-only cards are out.
- Order: OP-08, OP-07, OP-06, OP-05, EB-01, ST-10 to ST-14, then OP-04, OP-03, OP-02, OP-01, ST-01 to ST-09, then promos and unknown-legality cards, then the 16 held cards.
- Method: `docs/runbooks/new-set.md` a to h per set, unchanged: verified override, script, about 5 author tests and about 9 independent tests per card, adversarial review, one fix round. A severity-3 finding blocks the merge.
- Text is verified by hand against the official card list, never fetched by a script (ADR 0007). Data enters only through `cards:update`.
- **Push each set without asking** once it has passed review and the local gate (below); this standing approval covers this project's sets only (owner, 2026-12-18).
- **Never stop to ask the owner about a reading.** Script the best-supported reading, log it in `docs/OPEN-QUESTIONS.md` § "Readings taken (every-card project)", and keep going. The owner goes through that list at the end (Task 17).
- **Be stoppable at any moment.** Update `docs/STATUS.md` after every runbook step. Every commit leaves `main` building.
- Scripting agents work in their own worktrees, set up with `npm ci`, never a symlinked `node_modules` (a symlink runs the main tree's `@optcg` packages).
- Do not stage `claude-code-prompt-design-revisions-2026-12-09.md`. Stage named paths only.
- Commit trailer: `Co-Authored-By: <the model> <noreply@anthropic.com>`.
- American English in docs and UI text.

## Local gate (before every push)

Run in order. All must pass:

1. `npm run typecheck`
2. `npm run lint`
3. `npm test` (the full suite, every card's tests)
4. `npm run build` (includes the bundle check: Play cap 216 KB gz)

Then `git push origin main`. CI (`ci.yml`, e2e included) and `deploy.yml` follow. If CI fails, fixing it comes before anything else: diagnose, commit the fix, push. A `startup_failure` with no workflow change is a GitHub outage: check githubstatus, then dispatch `ci.yml` on `main`.

## Models and effort

- **Lead session** (runs this plan: audits, engine waves, merges, pushes): Opus 5.5, effort high.
- **Review agents** (procedure f, and the fix re-review in g): Opus 5.5, effort xhigh. This is where a wrong card is caught.
- **Scripting and independent-test agents** (procedure d and e): Sonnet 5.5, effort high, on trial for OP-08. From OP-07 on, switch both to Opus 5.5 high if OP-08's review finds more than 1 severity-3 finding per 50 cards, or if the independent tests disagree with more than 10% of the scripts. Record the result in STATUS.

## Review focus

Five failure modes the runbook's per-card tests do not reach on their own. Each has a test in the task that owns it.

1. **A deck mixing old and new sets** loads every set's script chunk. Task 2's Extra Regulation random games load scripts across all sets; a missed load throws (`toDef`), so the property catches it.
2. **Old cards that name rules changed since printing** (errata, the official card list's current text). The override holds the current official text, and the script follows it. Every set review (procedure step f) checks a sample against the official list's errata notes.
3. **A saved game or record from before a card was scripted** must still open. Per-card script hashes handle this. Procedure step h runs `engine/test/golden` and the record-compat tests in the local gate (part of `npm test`).
4. **A prompt gated on hidden cards** in old card wording ("if you have a card with X in your hand"). `cards/test/hidden-gate.test.ts` runs in the gate; an allowlist entry needs a one-line reason.
5. **Banned cards** (6 in the data) and unknown-legality promos (10) still count in "every English card". Task 1's english tally counts them, so Done cannot be reached by skipping them.

---

### Task 1: The coverage report counts every English card

**Files:**

- Modify: `cards/scripts/measure.ts` (`CoverageReport`, `BacklogEntry`, `blockRank`, `measure`)
- Modify: `cards/scripts/coverage-report.ts` (`formatTable`)
- Modify: `cards/test/measure.test.ts` (the "coverage arithmetic" block)
- Regenerate: `cards/data/coverage-report.json` (`npm run cards:measure`)

**Interfaces:**

- Produces: `CoverageReport.english: { overall: Tally; byBlock: Record<string, Tally>; bySet: Record<string, Tally> }`, which counts every card in the data, whatever its legality. `CoverageReport.backlog` holds every unscripted card, not only Standard ones. `BacklogEntry.held` is removed. The backlog's block order is 5, 4, 3, X, 2, 1, then no block.

- [ ] **Step 1: Write the failing tests** in `cards/test/measure.test.ts`, using the existing 13-card fixture:

```ts
it('counts every English card, whatever its legality', () => {
  expect(report.english.overall).toMatchObject({
    total: 13,
    scripted: 1,
    vanilla: 2,
    keywords: 1,
    unscripted: 9,
    playingFully: 4,
  });
  expect(report.english.overall.pct).toBe(30.77);
  expect(Object.keys(report.english.byBlock)).toEqual(['1', '2', '4', '5', 'null']);
  expect(report.english.bySet['OP-01']).toMatchObject({ total: 1, unscripted: 1 });
});
```

Replace the test "orders the backlog: block 5, 4, 3 and block 2 last and held…" with one named "orders the backlog: block 5, 4, 3, then 2, then 1, then no block; leaders first; then weight". It expects the ids `['OP17-001', 'OP17-006', 'OP17-004', 'OP13-002', 'OP13-001', 'OP03-001', 'OP03-002', 'OP01-001', 'P-001']` and asserts that no entry has a `held` key. The existing Standard tests stay as they are: `report.standard` is unchanged.

- [ ] **Step 2: Run the tests to see them fail.** `npx vitest run cards/test/measure.test.ts`. Expected: FAIL (`english` is undefined, and the backlog lacks OP03-002, OP01-001 and P-001).

- [ ] **Step 3: Implement.** In `measure()`, tally every card into `english` before the `isStandard` filter. Push every unscripted card to the backlog. Drop `held`. In `blockRank`, give 1 rank 5 and anything else rank 6. In `formatTable`, add an "All English cards" section in the same row format as Standard, before the Standard section.

- [ ] **Step 4: Run the tests to see them pass.** `npx vitest run cards/test/measure.test.ts`. Expected: PASS, apart from "committed coverage report … is up to date".

- [ ] **Step 5: Regenerate the report and run the card tests.** `npm run cards:measure && npx vitest run cards/test`. Expected: PASS. `npm run cards:report` prints "All English cards" with a total of 3,024, or the post-refresh count.

- [ ] **Step 6: Commit.** `git commit -m "feat(cards): the coverage report counts every English card" -- cards/scripts/measure.ts cards/scripts/coverage-report.ts cards/test/measure.test.ts cards/data/coverage-report.json`

### Task 2: Random Extra Regulation games in the property run

**Files:**

- Modify: `engine/test/support/decks.ts`
- Modify: `engine/test/property/games.ts` (`RunOptions`, `runGames`)
- Modify: `engine/test/support/random-game.ts` (its options type and the deck pick at line 86)
- Create: `engine/test/property/extra-games.test.ts`

**Interfaces:**

- Produces: `randomDeck(rng: number, format: 'standard' | 'extra'): { deck: NamedDeck; rng: number }`. `randomStandardDeck(rng)` stays as a wrapper for `randomDeck(rng, 'standard')`. Also `extraDecksFor(seed: number): [NamedDeck, NamedDeck]`, seeded as in `standardDecksFor` but with `seed ^ 0x3e7a0c0d`, and an `extra?: boolean` field in `RunOptions` and in the random-game options. It works like `standard`: when it is set, both seats play `extraDecksFor(seed)`.

- [ ] **Step 1: Write the failing test** `engine/test/property/extra-games.test.ts`. Copy `standard-games.test.ts`, with `TOTAL = Math.ceil(Number(process.env.ENGINE_GAMES ?? 60) / 4)` (15 games per push, 2,500 in the nightly), the describe name "random legal games with random Extra Regulation decks", `runGames(20 + part, tally, { extra: true, runs: Math.ceil(TOTAL / PARTS) })`, and one more test:

```ts
it('draws its decks from the whole English pool, block 1 included', () => {
  const decks = Array.from({ length: 40 }, (_, i) => extraDecksFor(i)).flat();
  const ids = decks.flatMap((d) => [d.leader, ...d.main]);
  expect(ids.some((id) => cards()(id)?.legality.standard.status === 'rotated')).toBe(true);
  for (const d of decks)
    expect(deckIssues(d, cards(), 'extra').filter((i) => i.severity === 'error')).toEqual([]);
});
```

`cards` comes from `../fixtures/index.ts` (as in `engine/test/support/decks.ts`), and `deckIssues` from the engine's `deck.ts`.

- [ ] **Step 2: Run it to see it fail.** `npx vitest run engine/test/property/extra-games.test.ts`. Expected: FAIL (`extraDecksFor` is not exported).

- [ ] **Step 3: Implement.** Write `randomDeck`: the pool is keyed by format, and `playable`, the copy limit, `bannedWith` and the `deckIssues` check read `c.legality[format]`. Add `extraDecksFor`, and wire `extra` through `runGames` and the random-game options.

- [ ] **Step 4: Run it to see it pass, then run the existing property tests.** `npx vitest run engine/test/property`. Expected: PASS. The Standard runs' decks are unchanged for the same seeds, because the Standard path draws the same random numbers.

- [ ] **Step 5: Commit.** `git commit -m "test(engine): random Extra Regulation games in the property run" -- engine/test/support/decks.ts engine/test/property/games.ts engine/test/support/random-game.ts engine/test/property/extra-games.test.ts`

### Task 3: The project in the plan, the decisions, the status and the questions

**Files:**

- Modify: `docs/PLAN.md`: Amendment A2 after A1. Row M6b's done criterion becomes "100% of English cards released by 2026-12-18 play fully, in Standard and Extra Regulation, except cards listed in STATUS with a reason". Risk 9's mitigation becomes "Lifted 2026-12-18 (owner): rotated cards stay playable in Extra Regulation". The M6b-3 order line matches the Global constraints order.
- Modify: `docs/adr/0014-live-updates.md`: a dated amendment line saying the block 2 hold is lifted and block 1 is added (owner, 2026-12-18).
- Modify: `docs/DECISIONS.md`: a new top entry, "2026-12-18 — Every English card plays fully". It covers the owner's request, both formats, the cutoff, the standing push approval, rulings collected to the end, and the approaches rejected (spec § Approaches).
- Modify: `docs/STATUS.md`: the milestone line names the project. Add a section "Every-card project" with one checklist line per set (Tasks 4 to 16), each with the cards to script, and a resume pointer: "Next: Task N, step X".
- Modify: `docs/OPEN-QUESTIONS.md`: add a section "Readings taken (every-card project)", a table with columns Set | Card | Text (the clause) | Reading taken | Alternative | Test file. It starts empty.

- [ ] **Step 1: Write the five edits above.** A2 states the estimate: about 1,130 cards, about 500 to 550 agent-hours, replaced by the OP-08 measurement.
- [ ] **Step 2: Run `npx prettier --check docs`.** Expected: clean.
- [ ] **Step 3: Commit the five files by path.** Then run the local gate and push (Tasks 1 to 3 go live together).

### Task 4: Refresh the card data to 2026-12-18

**Files:** `cards/data/sets/*.json`, `cards/overrides/`, `cards/effects/ST-37/`, `cards/effects/ST-38/`, `cards/effects/P/`, their tests, `cards/format/standard.json` (only if a new product needs a cited block), `cards/data/coverage-report.json`

- [ ] **Step 1: Run `npm run cards:update -- --refresh`.** Then `git diff --stat cards/data/sets` and `git diff -U0 cards/data/sets | grep -E '^[+-] ' | grep -v fetchedAt`. Expected: a list of real changes, or none.
- [ ] **Step 2: Check ST-37, ST-38 and the 11 promos from 2026-12-15** against the official card list as released: name, cost, power, counter, text, trigger and keywords. For each difference, update the override, change the script, and add a test that fails on the old text. Record the differences in `docs/research/ST-37-38-release-check.md`, one line each, or "no differences".
- [ ] **Step 3: Cards new since 2026-12-15** (any English product or promo): cite the block (runbook a) or list it in `gaps`. Add them to the Task 15 list in STATUS.
- [ ] **Step 4: Run `npm run cards:measure && npm run cards:effects-index && npx vitest run cards/test engine/test/cards`.** Expected: PASS.
- [ ] **Step 5: Commit the data alone first,** "feat(cards): card data as of 2026-12-18". Then commit the fixes. Run the local gate and push.

### The set procedure (used by Tasks 5 to 16)

For a set `<SET>`, on a batch branch `cards/<SET>` in a worktree:

1. **a. Block:** it is cited already for every set in this plan. Skip it unless Task 4 found a new product.
2. **b. Audit:** run `npm run cards:report`, then write `docs/research/m6b-audit/<SET>.md` (card table, then gaps `<SET>-G<n>` with file and size). Commit it. Update STATUS.
3. **c. Engine wave,** only if the audit found gaps. At most 8 to 10 primitives. Each is in `cards/src/dsl.ts`, `cards/src/dsl-validate.ts` `IMPLEMENTED` and the runtime, with a planted test in `engine/test/cards/<wave>/` that fails when its code is reverted (revert and watch it fail). Bump `ENGINE_VERSION` once if any recorded game could play out differently, and re-record the goldens. Run `npm run build` to confirm the Play cap holds. If it doesn't, make room or raise the cap with a DECISIONS entry. Merge to `main` before step d. Update STATUS.
4. **d. Scripting:** Leaders first, then `backlog` order. Groups of 15 to 25 cards, one agent each, in its own worktree (`npm ci`). Per card: the override (`verified: true`, source), the script `cards/effects/<SET>/<ID>.ts` (`<SET>_<NUM>`, `textHash`), about 5 author tests in `engine/test/cards/<ID>.test.ts`, the hidden-gate rule, `npm run cards:effects-index`. A reading with no official ruling becomes a row in OPEN-QUESTIONS § "Readings taken", with the card scripted on that reading. Other readings go in `docs/research/<SET>-scripting.md`. Merge the groups into `cards/<SET>`. Update STATUS.
5. **e. Independent tests:** agents that have not seen the scripts write about 9 black-box tests per card in `engine/test/independent/cards/<ID>.test.ts`. Disagreements are `it.fails`, with a line in `DISAGREEMENTS-<SET>.md`.
6. **f. Review:** a fresh agent writes `docs/reviews/m6b-<SET>.md`. It settles every disagreement, checks a sample of overrides against the official list's errata notes, and plays random games with the set's cards. For block 1 sets it uses `extraDecksFor` seeds with the set's cards forced in.
7. **g. One fix round:** every severity 3 and 4 is fixed with a test that fails on the old code, then only the fixes are re-reviewed. Whatever is still open goes to BACKLOG, and those cards are taken out of the set (they stay stats-only, listed in STATUS).
8. **h. Merge to `main`:** commit the overrides, scripts, registry and indexes, tests, review, `npm run cards:measure` output, and the STATUS line for the set (coverage, cards scripted, agent-hours, cards an hour). Run the local gate and push.
9. **Pace check:** if the set ran under 3 cards an hour, write the cause in STATUS and adjust the next set (smaller groups, the engine wave first). Do not stop.

### Tasks 5 to 11: block 2 (Standard), in order

Counts are unscripted cards as of 2026-12-15. Task 1's report gives the live numbers.

- [ ] **Task 5: OP-08** (100 of 119). The first set: measure the pace carefully, since its rate sets the estimate in PLAN A2. Update A2 with it.
- [ ] **Task 6: OP-07** (108 of 119)
- [ ] **Task 7: OP-06** (103 of 116)
- [ ] **Task 8: OP-05** (101 of 119)
- [ ] **Task 9: EB-01** (52 of 61)
- [ ] **Task 10: ST-10 to ST-14 together** (65 cards; one batch, one review)
- [ ] **Task 11: block 2 promos** (the unscripted `P` cards with block 2)

### Tasks 12 to 14: block 1 (Extra Regulation only), in order

Before Task 12, confirm that Task 2's Extra games are green in the nightly.

- [ ] **Task 12: OP-04** (about 107), then **OP-03** (about 102), each through the full procedure
- [ ] **Task 13: OP-02** (about 98), then **OP-01** (about 101), each through the full procedure
- [ ] **Task 14: ST-01 to ST-09 together** (about 110 cards), plus the block 1 promos

### Task 15: The remaining promos and the unknown-legality cards

- [ ] The 32 other unscripted `P` cards, the 10 unknown-legality promos (P-136, P-138, P-139, P-140, P-142, P-147, P-148, P-700, P-800, P-900), the stragglers in blocks 3 to 5 (`backlog` entries outside block 2, about 15), and any card Task 4 found. One batch through the procedure. Cite a block for each unknown promo where the official list gives one; otherwise it stays in `gaps`, scripted anyway.

### Task 16: The 16 held cards

- [ ] **The 11 waiting for an official-list read** (EB05-031, EB03-034, EB04-048, OP13-084, OP14-094, OP14-103, PRB02-017, OP10-010, OP10-064, OP11-031, ST15-005): read each card on the official list and script it per procedure d to h. A card whose official text truly cannot be reached stays held, with a row in "Readings taken".
- [ ] **The 5 held by design decisions** (D1 OP13-003, OP13-079, OP15-022; D5 OP09-081; D7 OP12-020; reasons in `docs/research/m6b-runtime-audit.md` §3): reopen each decision. Script the card, or write in DECISIONS why it stays stats-only (an exception in Done).

### Task 17: Done, and the rulings with the owner

- [ ] **Step 1: Run `npm run cards:report`.** Expected: "All English cards" at 100%, apart from the exceptions listed in STATUS, each with a reason.
- [ ] **Step 2: Confirm the nightly is green** with the Standard and Extra random games (`gh run list --workflow nightly.yml --limit 3`).
- [ ] **Step 3: Go through "Readings taken" with the owner,** set by set, one question at a time (owner, 2026-12-18). For each: the card text, the reading taken, the alternative. If the owner chooses differently, change the script with a test that fails on the old reading, and mark the row "owner: <answer>".
- [ ] **Step 4: Ship the changes from step 3** (local gate, push). Update STATUS: "Every-card project: done". Update PLAN row M6b. Write the DECISIONS line.
