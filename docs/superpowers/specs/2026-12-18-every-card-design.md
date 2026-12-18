# Every English card plays fully: design

Owner request, 2026-12-18. Approved in conversation the same day.

## Intent

The owner wants to play the simulator against a few friends online (the next project, designed after this one). Friends bring the decks they own, so every English card has to work: a card whose effect silently does nothing makes a friend game wrong. "All cards, all sets, all variants," English only, up to the day the work starts. This comes before friend play.

## Where things stand (2026-12-18)

- The deck builder already takes any card: Standard, and Extra Regulation, which allows every set from OP-01 (`app/src/decks/DecksRoute.tsx`, `engine/src/deck.ts`).
- Every English printing is already in the data and choosable per deck (commit `1e25e878`, 2026-12-15): 5,679 printings of 3,024 cards.
- ST-37, ST-38 and 11 promos already play fully (commit `ddcb653f`, 2026-12-15), built from data fetched before today's release.
- Cards whose effects do not run yet (`cards/data/coverage-report.json`, `npm run cards:report`):
  - block 2 (OP-05 to OP-08, EB-01, ST-10 to ST-14): 560 of 643;
  - block 1 (OP-01 to OP-04, ST-01 to ST-09): about 510 of 538 cards with effect text (27 scripted);
  - 16 held cards (STATUS "Cards still waiting"): 11 wait for an official-list read, 5 are stats-only by design decisions D1, D5, D7 (`docs/research/m6b-runtime-audit.md` §3);
  - 10 promos with unknown legality (`standard.json` `gaps`).
  - About 1,130 cards in all.

## Goals

1. Every English card released by the start date plays fully, in every set, Standard or Extra Regulation.
2. The card data matches the products as released, including ST-37 and ST-38 as sold today.
3. Every set goes live as soon as it is reviewed, one set at a time.

## Non-goals

- Japanese-only cards and the Japanese format (PROMPT.md non-goal stands).
- Friend play, the iPad pass: separate projects.
- AI strength with the newly scripted cards beyond what the AI already does for any Leader (M6b-7).
- Meta guides or playbooks for old archetypes.

## Anti-goals (failure even if the count reaches 100%)

- A card that does something different from its text or its official ruling. Speed never beats correctness: the runbook's verification, independent tests and adversarial review all stay.
- A prompt gated on hidden information (runbook step d.4), or any leak of hidden cards in a player's view.
- A change that breaks a recorded game, the Play route's bundle cap, or `main` building at every commit.
- Committing card images or Bandai text beyond what the existing card data already holds (CLAUDE.md).

## Constraints

- The method is `docs/runbooks/new-set.md`, steps a to h, unchanged, per set.
- Card data enters only through `cards:update` (ADR 0007, ADR 0015). Text is verified by hand against the official card list, never fetched by a script.
- Scripting runs locally, never in CI (ADR 0014).
- Commits land on `main` locally. **For this project the owner has given standing approval (2026-12-18): each set is pushed and deployed when it has passed review and every test, without asking.** The owner may stop the work at any time (to disconnect): `docs/STATUS.md` is kept current after every step, and work is committed in units that leave `main` building, so a fresh session can resume from STATUS.
- PROMPT.md's time-box: a set that runs over three times its estimate stops, its unfinished cards stay stats-only with the badge, and the rest goes to BACKLOG.

## Approaches

1. **The existing runbook, set by set, newest first (chosen).** It is how OP-09 to OP-18 were done, with measured quality: reviews, independent tests and goldens. Each set ships on its own.
2. **By mechanic across sets** (every "draw then trash" card, then every "K.O. up to"). Fewer engine waves in total, but nothing playable until whole sets fill in, and reviews lose the per-set unit. Rejected.
3. **Script fast, review later.** Faster on paper, but it would ship wrong cards to friend games, which is the anti-goal. Rejected.

## Decided

- **Step 0, refresh.** Run `npm run cards:update -- --refresh` against today's data. Compare ST-37, ST-38 and the 11 promos with the released cards on the official list, fix any change (overrides, scripts, tests), and take in any English card released since 2026-12-15 (its block cited per runbook step a).
- **Order:** OP-08, OP-07, OP-06, OP-05, EB-01, ST-10 to ST-14 (block 2); then OP-04, OP-03, OP-02, OP-01, ST-01 to ST-09 (block 1); then the 10 unknown-legality promos and the 16 held cards. Inside a set: Leaders first, then by play frequency (`coverage-report.json` `backlog` order; block 1 cards with no Limitless data follow in card-number order).
- **Per set:** the runbook's audit (b), engine wave if needed (c), scripting by about four agents in their own worktrees (d), independent tests by agents that have not seen the scripts (e), adversarial review (f), one fix round (g), merge to `main` (h, a local merge, not a PR, as OP-18 was done).
- **Rulings are collected to the end** (owner, 2026-12-18). Nothing stops for the owner during the project. When a card's wording has no official ruling, it is scripted with the reading best supported by the comprehensive rules and similar official rulings, marked in `docs/OPEN-QUESTIONS.md` (card, text, the reading taken, the alternative), and the card plays with that reading. When every set is done, the owner goes through the list set by set, one question at a time; a different answer becomes a fix with a test.
- **The 5 stats-only-by-decision cards** are reopened: each is scripted, or stays an exception with its reason written down.
- **Pace check:** the first set (OP-08) measures the rate. Fewer than 3 cards an hour means stopping to re-plan with the owner (PLAN risk trigger).
- **Docs:** PLAN.md gets Amendment A2 (block 2 hold lifted, block 1 added, the new estimate); DECISIONS records the change; STATUS carries a coverage line per set.
- **Random-game checks** cover the new cards: the nightly's random decks draw from Standard and, once block 1 has scripts, from Extra Regulation, against the invariant and leak properties.

- **Why the rotation hold is lifted** (PLAN risk 9, Amendment A1): the hold existed because block 2 might leave Standard after 2027-03-31, making its scripts wasted. They are not wasted for the owner: a rotated card stays playable in Extra Regulation, and friends bring the decks they own. Both formats are in scope, and Done is gated on both.
- **The cutoff is 2026-12-18.** Cards released after it follow the normal new-set runbook as they arrive and are not part of this project's Done. Step 0 takes in anything released up to the cutoff; a product with no cited block goes in `gaps` per runbook step a, and its cards are still scripted (Extra Regulation needs no block).
- **Variants share one script.** Every printing of a card id (alternate arts, parallels, reprints with the same id) is one card in the data (`artworks`) with one text and one script; official errata apply to all printings. A promo with its own id is its own card. "Play fully" is counted per card id, as `cards:report` does.
- **The bundle cap is not affected.** Scripts ship in per-set chunks loaded for the game at hand (DECISIONS, "Per-set script chunks"); route caps count static imports only (`scripts/bundle-routes.ts`). An engine wave adds runtime code to the engine chunk, which does count: a wave that would cross the Play cap makes room first or raises the cap with a DECISIONS entry.
- **Nightly and AI:** block 2 sets ship under the existing Standard random-game nightly. Random Extra Regulation decks join the nightly when the first block 1 set is scripted. The AI strength floor plays the pinned meta lists, which this work does not change.
- **The pace check runs per set,** first on OP-08. A set under 3 cards an hour is recorded in STATUS with its cause, and the next set's plan adjusts (smaller groups, an earlier engine wave); the work does not stop for the owner.
- **The 11 cards waiting for an official-list read** are read by the agents like any other card; only a card whose official text cannot be reached at all stays held and goes on the end-of-project list.

## Done

`npm run cards:report` shows 100% of English cards playing fully in Standard and Extra Regulation, except cards listed in STATUS with a reason (a ruling still open with the owner, or a design decision). Every set has its review in `docs/reviews/m6b-<SET>.md`. CI and the nightly are green.

## Left to the builder

- The split of each set into agent groups, engine wave contents, and test details, per the runbook.
- Estimate: about 1,130 cards at the measured 2.6 cards an hour is about 430 hours of scripting, plus review (15%) and engine waves: roughly 500 to 550 agent-hours. The OP-08 pace check replaces this figure.
