# ST-01 to ST-09 engine wave: what was built

Deliverable of the ST-01 to ST-09 engine wave (runbook `docs/runbooks/new-set.md` step c) for the one gap of the ST-01 to ST-09 audit ([m6b-audit/ST-01-09.md](m6b-audit/ST-01-09.md) section 3, `ST-01-09-G1`). Method as in [the OP-01 wave](m6b-wave-op01.md): the official ruling first, then the DSL shape, validator rules, a runtime path, a planted test on vanilla cards, then the card. The other cards of the batch are scripted on their own branches; this wave touches only ST05-010, the DSL and the engine.

## The ruling, first

| Entry | Says | Settles |
| --- | --- | --- |
| `qa_st-05.txt` Q4 (ST05-010) | Attacked twice by <Strike> Characters, it gains +6000 that turn | Once per battle, no [Once Per Turn]; the +3000 lasts the turn |

The moment (end of the Block Step), the blocker and the Leader have no ruling: audit R4, logged in `docs/OPEN-QUESTIONS.md` § "Readings taken".

## The primitive

| Part | What |
| --- | --- |
| DSL (`cards/src/dsl.ts`) | A timing `{ event: 'battling'; with: Filter }` |
| Validator (`dsl-validate.ts`) | `event:battling` in `IMPLEMENTED.timings`; `with` required and checked as a filter; `with` refused on any other event, the other events' qualifiers refused on it |
| Runtime (`flow.ts` `fireBattling`, called from `actions.ts` `block`) | When the block answer is applied (a block or none), the battle's two cards final: the attacker and the target (the blocker after a block) watch for each other; the other card must be in `characters` (a Leader never matches) and match `with`, read live (a granted attribute counts, G59). Nothing fires when a card of the battle has left the field. The effect resolves before `blockEnd`, so the battle still ends if it removed a battle card, and the power is in place for the Counter and Damage Steps |

The audit sketched the `fire` inside `runBattle`'s `blockEnd` step; that step already moves on to the Counter Step, so an effect fired there could remove a battle card without ending the battle. Firing at the block answer keeps the `blockEnd` check after the effect (DECISIONS 2026-12-19).

## Planted tests

`engine/test/cards/st0109-wave/g1-battling.test.ts` (6 tests on vanilla cards with a planted +3000 watcher): validation (no `with`, `battledWith` on it, `with` on `battleEnded`); the attacker against a <Strike> Character fires once, after the declaration and before the Counter Step; a <Slash> Character and a <Strike> Leader do not match (controls); a <Strike> blocker is the card battled; the watcher as the target attacked twice fires per battle; a battle that ends before the Block Step does not fire (control). The four firing tests fail with the call removed.

## The card

ST05-010 Zephyr was read by hand against the official card list (series 569005, the local copy in `.cache/track-b/official`) on 2026-12-19: name, stats, attribute, types and text match `cards/data` (the list writes ＜Strike＞ for the data's quotes); `cards/overrides/ST05-010.json` is `verified: true`.

| Card | Script | Tests |
| --- | --- | --- |
| ST05-010 Zephyr | `battling` with `{ attribute: 'Strike' }`: +3000 `thisTurn` self; [Activate: Main] [Once Per Turn] `donMinus 1`: +2000 `thisTurn` self | 7 (`engine/test/cards/ST05-010.test.ts`): attacks a <Strike> Character, +3000 before the Counter Step; Q4 attacked twice, +6000; attacked by a <Slash> Character, nothing; attacks the Leader and a <Strike> blocker blocks (+3000), a <Slash> blocker blocks a <Strike> target (nothing); a <Strike> Leader attacked or attacking, nothing; the target bounced before the Block Step, nothing; the [Activate: Main] once |

The Q&A ledger row QA-ST05 Q4 is now `tested`.

## Results

`ENGINE_VERSION` stays 0.5.23 and the goldens are not re-recorded: with no `battling` timing on either battle card, `fire` adds no pending entry and takes no id, and only ST05-010 has one. A record holding ST05-010 carries a different per-game scripts hash (`scriptsVersionOf`).
