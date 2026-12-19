# OP-02 engine wave: what was built

Deliverable of the OP-02 engine wave (runbook `docs/runbooks/new-set.md` step c) for the three gaps of the OP-02 audit ([m6b-audit/OP-02.md](m6b-audit/OP-02.md) section 3). Method as in [the OP-04 wave](m6b-wave-op04.md): the official ruling first, then a DSL type, validator rules, a runtime path, a planted test on vanilla cards, then the card. The other OP-02 cards are scripted on their own branches; this wave touches only these three cards, the DSL and the engine.

## The rulings, first

| Entry | Says | Settles |
| --- | --- | --- |
| `qa_op02.txt` Q2 (OP02-002) | A Character reduced to cost 7 by another effect can be chosen | the filter reads the current cost (no engine change) |
| Q3 (OP02-002) | ST01-011 Brook gives 2 rested DON!! at once: −2 | G1: one event per DON!! card, not per instruction |
| Q43 (OP02-064) | Mr.2 moved off the field during the battle is a new card: not placed | G2: the delayed body names the card by its instance (`isSelf`), as OP04-009's delayed return does |
| Q44 (OP02-064) | Your own Character can be chosen | the script (`owner: 'any'`) |
| Q45 (OP02-064) | The attack target was the Character placed: Mr.2 still goes at the end of the battle | G2: a delayed step, not the `battleEnded` watcher (which needs the battled Character still there) |
| Q57 (OP02-071) | The opponent's DON!! returned to the opponent's DON!! deck counts | G3: `owner: 'any'` |
| Q58 (OP02-071) | DON!! −2 returns 2 at once: +1000 | one `donReturned` event per instruction (as before) |

Readings with no ruling (audit R2, R5, R12) are logged in `docs/OPEN-QUESTIONS.md` § "Readings taken".

## The primitives

| Gap | Part | What |
| --- | --- | --- |
| G1 | DSL, validator | `AutoTiming` gains `{ event: 'donGiven'; to: Selector }`; `event:donGiven` in `IMPLEMENTED.timings`; `to` is required, its zones are `leader` or `characters`, and it has no `pick` |
| G1 | Ops, effects (`ops/index.ts` `hooks.donGiven`; `effects/run.ts`) | Every place a DON!! lands on a card calls the hook with the card and the count: the Main Phase attach (`ops.giveDon`), the `giveDon` cost, the `giveDon` action (each part, active and rested) and `moveDon` (the receiving card, reading R2) |
| G1 | Flow (`flow.ts` `hooks.donGiven`) | `fire` once per DON!! card; a watcher matches when its `to` selector, read for the watcher, contains the card. The [Your Turn] is the ability's `yourTurn` condition, read at the event |
| G2 | DSL, validator | `delayed.at` gains `endOfThisBattle`, valid only in an auto whose timings are all `whenAttacking`, `onOpponentAttack` or `onBlock`, or a [Counter] |
| G2 | Compile, state, run | `Delayed.at` and the `delay` instruction carry `endOfThisBattle`; a `delay` with no battle in progress registers nothing |
| G2 | Flow (`runBattle` `end` step, `fireDelayedBattle`) | Before the end-of-battle fire, every `endOfThisBattle` entry joins the pending queue as one batch (timing `endOfThisBattle`). A battle that ends early (the attacker or target left the field) still reaches its `end` step; the end-of-turn delayed fire takes only entries with no `at`, so it never runs one twice |
| G3 | DSL, validator, flow | `donReturned` `owner` is `P \| 'any'`; `fireDonReturned` matches every returner for `any` |

## Planted tests

`engine/test/cards/op02-wave/` (19 tests on vanilla cards with planted abilities):

- `g1-don-given.test.ts` (8): validation (no `to`, a Stage, a pick, a foreign qualifier); the Main Phase attach to the Leader and to a Character fire once; an effect giving 2 rested DON!! fires twice (Q3); a `giveDon` cost fires before the effect; a `moveDon` of 2 fires twice (R2); a DON!! given to an opponent's card (control); the opponent's G20 give to your Character fires it.
- `g2-end-of-this-battle.test.ts` (5): validation ([When Attacking] and [Counter] accepted, [On Play] and [Activate: Main] refused); the attacker goes to the deck bottom at the end of the battle, not before; the attack target removed by the effect (Q45); the card left the field during the battle (Q43); runs once (control).
- `g3-don-returned-any.test.ts` (5): validation; your return; the opponent's return (Q57); 2 returned at once is one event (Q58); `owner: 'you'` still ignores the opponent's (control).

G1 to G3 fail without their runtime change (nothing fires, the delayed body never runs, the opponent's return does not match), the controls aside.

## The cards

Scripts in `cards/effects/OP-02/`, tests in `engine/test/cards/`. The three cards were read by hand against the official card list (series 569102) on 2026-12-19: name, stats, attribute, types and text (Errata Card text for OP02-002 and OP02-071) match `cards/data` with the audit's fixes; the three overrides are now `verified: true`.

| Card | Script | Tests |
| --- | --- | --- |
| OP02-002 Monkey.D.Garp (G1) | [Your Turn] `donGiven` to your Leader or Characters: up to 1 opposing Character cost <= 7 gets −1 cost this turn | 5: the attach to the Leader then to a Character (twice −1); up to 1; Q2; Q3 with ST01-011 Brook; the opponent's turn |
| OP02-064 Mr.2.Bon.Kurei(Bentham) (G2) | [DON!! x1] [When Attacking] optional cost trash 1: up to 1 Character (either player's) cost <= 2 to its owner's deck bottom; delayed `endOfThisBattle`: this Character to its owner's deck bottom | 7: the full effect; Q44; Q45; Q43 with a [Counter]; R12 declined; R12 paid with none placed; no DON!! |
| OP02-071 Magellan (G3) | [Your Turn] [Once Per Turn] `donReturned` owner `any`: this Leader +1000 this turn | 5: your return (ends with the turn); Q57; Q58; once per turn; the opponent's turn |

The Q&A ledger rows QA-OP02 Q2, Q3, Q43, Q44, Q45, Q57 and Q58 are now `tested`.

## Results

`ENGINE_VERSION` stays 0.5.23 and the goldens are not re-recorded: no recorded game changes. The `donGiven` hook queues an effect only for a `donGiven` timing (and changes nothing in the state otherwise), the battle-end queue acts only on an `endOfThisBattle` entry, and `owner: 'any'` is read only by OP02-071. A record holding one of the three cards carries a different per-game scripts hash (`scriptsVersionOf`).

The audit's power fix (OP02-071 Magellan 6000 to 5000) broke four independent tests that used Magellan as an inert 6000 Leader: `eb05/EB05-001`, `op17/OP17-034`, `op16/OP16-055` and `eb04/EB04-004` now use ST10-002 Monkey.D.Luffy (6000, only an [Activate: Main]). Still failing on the base, outside this wave: `op16/OP16-040` (the OP02-065 name fix "Mr.3(Galdino)"), `OP03-017` and the `qa_op03.json` ledger (OP-03 in progress), and `prettier --check` on eleven OP-03 test files.
