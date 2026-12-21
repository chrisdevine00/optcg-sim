# Held engine wave: what was built

Deliverable of the engine wave for the held cards (every-card project, Task 16, runbook `docs/runbooks/new-set.md` step c) for the four gaps of the held audit ([m6b-audit/held.md](m6b-audit/held.md) section 3, held-G1 to held-G4). These are the four Leaders the "M6b-1 decisions" of 2026-11-23 kept stats-only (D1 OP13-003 and OP15-022, D5 OP09-081, D7 OP12-020; `m6b-runtime-audit.md` §3). Method as in [the OP-01 wave](m6b-wave-op01.md): the official ruling first, then the DSL shape, validator rules, a runtime path, a planted test on vanilla cards, then the card. The four Leaders are scripted on the same branch as group B (`docs/research/held-scripting-gB.md`).

## The rulings, first

| Entry | Says | Settles |
| --- | --- | --- |
| QA-OP12 Q22 (OP12-020) | Attacked the Leader, a [Blocker] Character blocked: may set active after the battle | The condition is read when the [Activate: Main] resolves, after the battle; a blocker Character counts |
| QA-OP12 Q23 | Attacked a Character, a [Blocker] Leader blocked: no | Only a Character as the other card |
| QA-OP12 Q24 | [DON!! x3] may be reached after the battle | Read on activation |
| QA-OP12 Q25 | The Character removed in the Attack, Block or Counter Step: no | A battle counts from the Damage Step |
| QA-OP13 Q4 (OP13-003) | No DON!! on the field at the start of the first turn: nothing given | "Any DON!! on your field" is read before placing |
| RL-26, QA-OP15 Brook rows 1 and 2 (OP15-022) | Cards added back do not cancel the loss; with 3 or fewer cards the [Activate: Main] trashes all and sets a Character active | The loss is at the end of the turn, whatever the deck holds |
| QA-OP10 OP10-098 | A Leader rule negated when the deck reaches 0: its owner loses | The rule is read at the rule processing, not negated then |
| QA-OP09 Q19 to Q24, QA-PRB01 Q6 (OP09-081) | A [Trigger] "activate this card's [On Play]" does nothing (Q19); [When Attacking] still works (Q22); an [On Play] Character still has one (Q23, Q24, PRB01 Q6) | D5's two open points |

## The primitives

| Gap | DSL (`cards/src/dsl.ts`) | Validator (`dsl-validate.ts`) | Runtime |
| --- | --- | --- | --- |
| held-G1 (S, OP12-020) | Condition `{ battledThisTurn: { with: 'opponentCharacter' } }` | The one `with` value, no other key | `History.battled` (state.ts); `recordBattle` (history.ts), called in `runBattle`'s `damage` step (flow.ts) before the compare: each card of the battle is recorded when the other is in `characters`; `recordBattle` asks `tracksBattles` (a card reads `battledThisTurn`, memoised per set of defs), so only a game holding the card keeps the list, not every game that keeps history for OP15-002, ST33-004 or OP16-100 (fix round, review m6b-held H1); `holds` (eval.ts) reads `battled.includes(self)`; the hash reads the ids as board positions |
| held-G2 (S, OP13-003) | Rules clause `{ donPhaseToLeader: 1 }` | Value 1 only | `Def.donPhaseToLeader` (defs.ts, as `deckOutWins`); the `don` step of `runTurn` (flow.ts) counts the DON!! on the field before `placeDon`, then, with some, at least 1 placed and the Leader not negated, calls `giveDon` on the Leader (which fires `donGiven` watchers, R8) |
| held-G3 (M, OP15-022) | Rules clause `{ deckOutAtEndOfTurn: true }` | `true` only | `Def.deckOutAtEndOfTurn`; `State.deckOutDue` (absent in every other game); `ruleProcessing` (ops) takes a deck-out loser whose Leader has the rule, not negated, out of the losers and records the turn (once due, a later negation does not bring it forward, R9); `deckOutAtTurnEnd`, called first in `endPass` (flow.ts), ends the game for every player due that turn (both: `bothLost`). Hash, `determinize` and `scenarioOf` (`deck-out-due`, not expressible) carry the field. `queries.deckOutDue` reports it |
| held-G4 (M, OP09-081) | Restriction `'onPlayNegated'` | In `IMPLEMENTED.restrictions`; on a player only (`you` / `opponent`), as a timed `restrict` action or a permanent (the one permanent restriction allowed on a player) | `ModKind 'onPlayNegated'` (timed form, a modifier on that player's Leader, `run.ts`); `onPlayNegated(s, p)` (eval.ts) reads the modifier or a live (not negated) permanent of either side naming `p`. Two read sites: `runPlay` `place` (flow.ts) skips the [On Play] `fire` for the playing player, and `activate { ability: 'onPlay' }` (run.ts) resolves to nothing (Q19). Printed-timing filters (G49) are untouched (Q23, Q24) |

The app log has words for the new modifier ("[On Play] effects negated", `app/src/play/game/text.ts`).

### The AI (held-G3)

`ai/src/search/heuristic.ts` never scored an empty deck as a loss: it grades a short deck (−1.5 per card under 5) and reads `queries.result`. With Brook a deck-out ends no game at once, so the evaluation now reads `queries.deckOutDue`: a player whose loss is due this turn scores as lost (`result` ±`win`), the other as won, and the other terms stay. The lethal search (`ai/src/search/lethal`) counts damage only and is not affected; a due loss is reached by the search at `endPass` like any other result. Test: `ai/test/held-deck-out-due.test.ts`.

## Planted tests

All in `engine/test/cards/held-wave/` on vanilla cards and a plain Leader with planted abilities or a planted rule in its `Def`. Each was run with its code reverted (the call removed or the helper short-circuited); the failing tests are listed, the others are controls.

| File | Tests | Fail when reverted |
| --- | --- | --- |
| `g1-battled-this-turn.test.ts` | 8: validation; no battle (control); K.O. in the Damage Step; a lost battle; Q22 blocker Character; Q23 blocker Leader (control); Q25 removed in the Counter Step (control); next turn (control) | 3 (K.O., lost battle, Q22) |
| `g2-don-phase-to-leader.test.ts` | 7: validation; 2 placed, 1 given; no rule (control); Q4 no DON!! (control); a DON!! deck of 1; negated Leader (control); a `donGiven` watcher fires once (R8) | 3 |
| `g3-deck-out-at-end-of-turn.test.ts` | 8: validation; no rule (control); due then lost at `endPass`; a card put back (QA-OP15 Brook); on the opponent's turn; OP10-098 negated (control); R9 negated later; the opponent defeated first | 5 |
| `g4-on-play-negated.test.ts` | 8: validation; no restriction (control); permanent on `you`; permanent on `opponent`; Q22 [When Attacking] (control); a negated source (control); the timed form through the opponent's next turn and back; Q19 [Trigger] activate [On Play] | 4 |

## Results

`ENGINE_VERSION` stays 0.5.23 and the goldens are not re-recorded (`engine/test/golden`, `engine/test/records` pass unchanged, before and after the four scripts). No earlier script uses any of the shapes: the history key, the two rules clauses and the restriction are read only by the four Leaders, `deckOutDue` is absent in every other game and `History.battled` in every game without a `battledThisTurn` reader (until the fix round of review m6b-held H1 it was recorded in any game keeping per-turn history), and the DON!! Phase read is a count with no state change. A record holding one of the four Leaders carries a different per-game scripts hash (`scriptsVersionOf`), as for every set wave (DECISIONS 2026-12-19, ST-01 to ST-09 and OP-01 to OP-04 waves).

Owner note carried from the audit: QA-OP12 Q25 (a battle counts from the Damage Step) and ST05-010 Zephyr's `battling` (fired at the block answer, ST-01 to ST-09 wave reading R4) read "battles" at two different moments; logged for the Task 17 walk-through.
