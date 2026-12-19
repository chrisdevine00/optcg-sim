# OP-03 engine wave: what was built

Deliverable of the OP-03 engine wave (runbook `docs/runbooks/new-set.md` step c) for the four gaps of the OP-03 audit ([m6b-audit/OP-03.md](m6b-audit/OP-03.md) section 3). Method as in [the OP-04 wave](m6b-wave-op04.md): the official ruling first, then a DSL type, validator rules, a runtime path, a planted test on vanilla cards, then the card. The other OP-03 cards are scripted on their own branches; this wave touches only these seven cards, the DSL and the engine.

## The rulings, first

| Entry | Says | Settles |
| --- | --- | --- |
| `qa_op03.txt` Q16, Q17, Q21, Q23, Q24 (OP03-040, -041, -043, -047, -051) | The opponent checks the Life card for the damage, then this effect activates and resolves, then, if the checked card has a [Trigger], the opponent may activate it | G1: the watcher resolves between the Life check and the [Trigger] decision, a card-specific exception to CR 8-6-2 (an effect whose timing is met during damage processing waits for its end) |
| Q18 (OP03-043) | Gaimon's effect fires on the damage of any attack of yours | G1: without `attacker`, the dealer's watchers fire for any attacker |
| Q19 (OP03-043) | Not when a Life card is moved to the hand or trashed by another card's effect | G1: battle damage only (`f.battle`) |
| Q20 (OP03-043) | A [Double Attack]'s 2 damage fire it once | G1: once per damage frame, at the first Life card taken (`f.taken === 1`) |
| Q22 (OP03-047) | The return may be taken and the deck trash declined | the script (a `may` after the move) |
| Q37 (OP03-091) | Base cost 6 under OP02-121 Kuzan's −5 is 1; set to 0, it stays 0 when Kuzan leaves | G3: the set is at the base stage; the −5 still applies over it (0 − 5 floors at 0) and its leaving changes nothing |

The comprehensive rules (`.cache/track-f/rule_comprehensive.txt`) were read for G1's timing: CR 7-1-4-1-1-2 (the top Life card is added to the hand, or its [Trigger] activated instead), 7-1-4-1-1-3 (a [Double Attack] repeats that step), 8-6-2 and 8-6-2-1 (effects triggered during damage processing wait for its end; a [Trigger] suspends it). A Character attacked and K.O.'d in battle takes no Life (CR 7-1-4-1-2), so it never fires; a damage determined against 0 Life wins the game (CR 7-1-4-1-1-1) and takes no card, so it does not fire either. A [Double Attack] whose attacker leaves during the first [Trigger] still deals its second point (QA-GR), but the watcher has already resolved at the first. For G2, QA-OP09 Q28, Q33 and Q37 (OP09-081, -093, -098) rule that a Nami negated by those cards whose deck then reaches 0 loses: the clause is read only while the Leader is not negated. This overturns the audit's R23 on that point (it read the clause as a rule a negation does not touch); `engine/test/qa/qa_op09.test.ts` holds those rows and failed until the check was added. The rest of R23 (her own mill, her Draw Phase, a double deck-out) and G4's R20 have no ruling (logged in `docs/OPEN-QUESTIONS.md`).

## The primitives

| Gap | Part | What |
| --- | --- | --- |
| G1 | DSL, validator | `AutoTiming` gains `{ event: 'damageDealt'; attacker?: 'self' }`; `event:damageDealt` in `IMPLEMENTED.timings`; `attacker` only `'self'`, no `owner` |
| G1 | Flow (`flow.ts` `runDamage`, `fireDamageDealt`, `askTrigger`, `drainPending`) | At the first Life card a battle damage takes (`f.battle`, `f.taken === 1`), after a [Banish] trash or a face-up card's redirect, or with the card held as `pending`, the dealer's (`f.by`) field watchers fire; with `attacker: 'self'` only the battle's attacker. Their pending entries go to the head of the queue. If any queued, the frame sets `ask` and returns; `drainPending` resolves a head entry with timing `damageDealt` while a damage frame is on top (everything else still waits for the end of the damage, CR 8-6-2); the frame then asks the `trigger` decision (`askTrigger`, the old code) |
| G2 | DSL, validator | `RulesClause` gains `{ deckOutWins: true }` |
| G2 | Defs, rules (`defs.ts` `toDef`, `ops/index.ts` `ruleProcessing`) | `Def.deckOutWins` from the script's rules (as `alsoNamed`). A deck-out loser whose Leader has it, not negated (QA-OP09 Q28, Q33, Q37), wins instead (`reason: 'deck out (rule)'`); the other player's defeat at the same check is moot; two such winners at one check draw. A damage-at-0 loss is not a deck-out and still loses |
| G3 | DSL, validator | `Action` gains `{ setCost: { target; value; duration } }` in `IMPLEMENTED.actions`, validated as `setBasePower`; `hidden.ts`, `hidden-gate.ts` and the lethal bound's safe ops know it |
| G3 | Run, derive (`run.ts`, `derive.ts` `compute`, `state.ts` `ModKind`) | A timed `baseCost` modifier; `compute` takes the latest one as the cost before the `cost` deltas, then floors at 0. Every `cost` change, permanent or timed, before or after, applies over it. The log words: "cost set to N" |
| G4 | DSL, validator | `Take.to` gains `'trash'`; no `reveal` on it (the trash is public) |
| G4 | Run (`run.ts` `lookAtTop`) | A third destination in the take loop: the chosen cards go face-up to the trash (`reason: 'search'`); the prompt says "to trash" |

## Planted tests

`engine/test/cards/op03-wave/` (21 tests on vanilla cards with planted abilities):

- `g1-damage-dealt.test.ts` (6): validation; the watcher's draw is done while the Life card waits on its decision; a [Double Attack] fires once; a [Banish] damage fires; another attacker does not fire `attacker: 'self'` and the Leader's attack fires the plain form; effect damage, a battle K.O. and a damage at 0 Life do not.
- `g2-deck-out-wins.test.ts` (6): validation; an effect draw from an empty deck wins; a Draw Phase deck-out wins; the opponent's deck-out still loses; both decks at 0 at one check: the rule's player wins, and without the rule both lose (control); a negated Leader loses (QA-OP09 Q28).
- `g3-set-cost.test.ts` (5): validation; cost 4 to 0 for the turn, 4 the next; Q37; a +2 after the set reads 2 (R21); a set to 3 reads 3.
- `g4-look-trash.test.ts` (4): validation; 2 of 5 trashed and 3 to the bottom; none trashed; a deck of 3 is looked at in full.

G1 to G4 fail without their runtime change (the timing, the clause, the action and the destination are refused or never read).

## The cards

Scripts in `cards/effects/OP-03/`, tests in `engine/test/cards/`. The seven cards were read by hand against the cached official card list (series 569103) on 2026-12-19: name, stats, attribute, types, text and [Trigger] match `cards/data`. OP03-051's override (its accented name) is now `verified: true`; the six others have new `verified: true` overrides with that source, OP03-041's with `keywords: ["Rush"]`.

| Card | Script | Tests |
| --- | --- | --- |
| OP03-040 Nami (Leader) (G1, G2) | `rules: [{ deckOutWins: true }]`; [DON!! x1] `damageDealt` `attacker: 'self'`: may mill 1 | 6: Q16; declined and no DON!!; her own mill of her last card wins; a Draw Phase deck-out wins; the opponent's deck-out and a double deck-out; negated, she loses (QA-OP09 Q28) |
| OP03-041 Usopp (G1) | [Rush]; [DON!! x1] `damageDealt` `attacker: 'self'`: may mill 7 | 5: Q17; declined and no DON!!; another attacker; a Character attacked; [Rush] |
| OP03-043 Gaimon (G1) | `damageDealt`: may [mill 3, labelled]; if it trashed any: move this Character to the trash | 5: Q18 and Q21; the Leader's attack and a decline; Q19; Q20; an empty deck (R16) |
| OP03-047 Zeff (G1) | [DON!! x1] `damageDealt` `attacker: 'self'`: may mill 7; [On Play] return up to 1 cost <= 3 (either player's) to the owner's hand, then may mill 2 | 5: Q23; no DON!!; Q22; a cost 4 refused and your own Character (R17); returning nothing |
| OP03-051 Bell-mère (G1) | [DON!! x1] `damageDealt` `attacker: 'self'`: may mill 7; [On K.O.] may mill 3 | 5: Q24; no DON!!; declined; [On K.O.] accepted and declined |
| OP03-083 Corgy (G4) | [On Play] look at 5, take up to 2 to the trash, rest to the bottom in any order | 5: 2 trashed; 1; none; a deck of 2; public trash, hidden bottom (R20) |
| OP03-091 Helmeppo (G3) | [On Play] `setCost` 0 this turn on up to 1 opponent Character with no base effect | 5: cost 4 to 0 and back; Q37; a Character with an effect refused; +2 after (R21); none chosen |

Gaimon's "If you do" reads a label on the mill itself, not on the `may`: an accepted `may` counts even when its body does nothing, so with an empty deck Gaimon would trash itself; the mill's label is set only when a card moved (`acted`, R16).

The Q&A ledger rows QA-OP03 Q16 to Q24 and Q37 are now `tested`.

## Results

`ENGINE_VERSION` stays as it was (0.5.23) and the goldens are not re-recorded: no recorded game replays differently. G1 and G2 touch shared flow, but only through forms no earlier card has. `fireDamageDealt` matches only the new timing; with no such watcher it queues nothing, leaves `pending` as it was (the same array), sets no frame field and the `trigger` decision is asked exactly as before. The new `drainPending` branch needs a pending entry with timing `damageDealt` at the head; without one a damage frame on top still drains nothing, as before. `ruleProcessing`'s new check needs a Leader whose definition carries `deckOutWins`, which only OP03-040's script sets (the QA-OP09 Nami tests planted a stand-in ability on the unscripted card; the defeat they expect is unchanged). `setCost` and the `trash` take are new forms. A record holding one of the seven cards carries a different per-game scripts hash (`scriptsVersionOf`).

Not done: the lethal search's `winsByEffect` (`ai/src/search/lethal/bound.ts`) does not know that a Leader with `deckOutWins` wins by milling its own deck; it treats a self-mill as not ending the game, so the search may miss a Nami win by her own mill. That is a search hint, not a rule; noted for the AI work.
