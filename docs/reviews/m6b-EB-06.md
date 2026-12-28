# M6b review: EB-06 preview cards (EB06-022, EB06-045, EB06-047)

**Reviewer:** independent test author and adversarial reviewer (one subagent). The scripts and author tests were read only after the independent tests were written and run.
**Build reviewed:** uncommitted worktree on `claude/new-card-releases-23196e` at `f3d1d3a8`. No script, author test, data or other existing file was edited.

**Rule:** severity 4 = hidden-information leak or wrong game result; 3 = rules error that changes play, or blocking defect; 2 = notable defect; 1 = nit. Any 3 or 4 fails.

**Verdict: PASS.** No severity 2, 3 or 4. Four severity 1 findings. No disagreement between the independent tests and the scripts, so there is no `DISAGREEMENTS-EB-06.md`.

## Source re-read

`https://onepiecetopdecks.com/leaks-eb06-east-blue/`, read on 2026-12-24 through WebFetch (only that page). Names, cost, power, counter, colour, attribute, types and rarity of the three cards match the records; none shows a Trigger. The differences in wording are presentation only:

- The page writes `<Rush>`; the record has `[Rush]`.
- The page writes "If your leader" (lower-case) on EB06-045.
- The page's two EB06-045 options read "Play up to two characters with 1000 power, other than {Nami} from your trash." and "Add up to 3 characters with a cost of 4 or less from your trash to your hand." The record writes "2", "[Nami]", "Characters", no comma, and bullet marks.

The page shows two dates run together (November 30 and December 22, 2026). It is a fan page, so the wording is not authoritative; the records are correctly `stage: "revealed"`.

## Tests

- Independent: `engine/test/independent/cards/EB06-022.test.ts` (10), `EB06-045.test.ts` (10), `EB06-047.test.ts` (9). All 29 pass. EB06-047 uses a made-up vanilla [Monkey.D.Luffy] with 1000 power, because no printed one exists.
- Author tests: 3, 3 and 2; all pass.
- `cards/test`, run file by file: `script-text`, `dsl`, `optional-cost`, `hidden-gate`, `data`, `effects-index`, `preview`, `card-tests`, `guard`, `coverage`, `printings` pass.
- `tsc -p tsconfig.json --noEmit` is clean with the new test files.

## Script versus card text

| Card | Compared | Result |
| --- | --- | --- |
| EB06-022 | [Rush] only with a {Fish-Man} Leader and only for itself; draw 3 is unconditional and comes before the play; "up to 1"; Character, {Fish-Man}, cost exactly 1, from hand | matches |
| EB06-045 | Leader condition; one of two options; option 1: up to 2 Characters, power 1000, not [Nami], from trash; option 2: up to 3 Characters, cost 4 or less (Nami allowed), to hand | matches (label: R1) |
| EB06-047 | cost is trashing itself; up to 1; [Monkey.D.Luffy] with power 1000; Character; from trash; no once-per-turn | matches |

Points probed:

- EB06-022 with no legal card in hand after the draw still asks the pick at max 0, and the opponent sees only "Your opponent is choosing." No leak through the prompt (runbook d.4).
- EB06-022 with exactly 3 cards in deck: the game ends by deck out. This is the engine's general rule handling.
- Full Character area: EB06-022 and EB06-045 make the player trash a Character for each card played; EB06-047 frees its own slot first.
- EB06-047 is offered with no target in the trash. Correct: the cost is payable and the effect is "up to".

## Findings

### EB06-R1 (1) EB06-045: the ability label leaves out "other than [Nami]"
- `cards/effects/EB-06/EB06-045.ts`, `label`: "play up to 2 Characters with 1000 power from your trash". The label is carried on the decision's `source.label`. The option labels and the filter are correct, so play is not affected.
- **Fix:** add "other than [Nami]" to the label.

### EB06-R2 (1) Author tests are thinner than the runbook asks
- Runbook d.3 asks for about 5 per card; there are 3, 3 and 2. Missing on the author side: EB06-022 actually attacking with [Rush] and the full Character area; EB06-045 playing two cards and declining; EB06-047 declining the play. The independent tests cover all of these.

### EB06-R3 (1) EB06-047 can do nothing useful until a target exists
- No [Monkey.D.Luffy] with 1000 power is in the card data, so in the current pool the ability only trashes this Character. This is literal and not a script fault. Recheck when more of EB-06 is revealed. Whether the AI would use the ability for no gain was not checked.

### EB06-R4 (1) EB-06 is not listed in the format's `gaps`
- `cards/format/standard.json` has no block and no gap line for EB-06. `new-set.md` step a asks for the gap line; `card-preview.md` step 4 says to leave the block unknown. Standard legality correctly shows "unknown".

## Data notes (not card findings)

- `cards/data/sets/EB-06.json` agrees with the three preview records on every printed field.
- `OP-18.json`, `ST-37.json` and `ST-38.json` change only by gaining `availableFrom: 2026-11-20`, a past date.
- `cards/scripts/update.ts` now takes a set name from the release calendar before the old manifest. No test of that line was found in `cards/test/preview.test.ts`.

## Random games

A temporary test file (removed afterwards) replaced the deck support with decks built around the three cards: OP14-040 with 4 EB06-022, and OP09-061 with 4 each of EB06-045 and EB06-047, filled with random scripted cards of the Leader's colours.

- 600 random games on the `games.ts` property (invariants after every action, replay hash, listed actions reduce, unlisted actions throw): pass. 110,019 actions, 0 capped, no Anomaly.
- A separate 600 games for coverage: EB06-022 played 139 times, EB06-045 194, EB06-047 500 and activated 461. Mode picks were not counted per card.
- The standard-deck modes of `leaks.test.ts` and `skeleton-diff.test.ts`, with the same decks: pass. The meta and entropy modes were not run: they expect particular meta lists, and failed on the substitute lists before testing anything.

## Not done

- No mutation checks: the brief forbade editing the scripts.
