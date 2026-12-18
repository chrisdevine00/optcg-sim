# OP-08 engine wave: what was built

Deliverable of the OP-08 engine wave (runbook `docs/runbooks/new-set.md` step c) for the one gap of the OP-08 audit ([m6b-audit/OP-08.md](m6b-audit/OP-08.md) section 3): **OP-08-G1**, an attack that costs the attacker's controller cards from hand. The method is the one used in [wave 8](m6b-wave8.md): the official ruling first, then a DSL type, validator rules, a runtime path, a planted test on vanilla test cards that fails with the implementation reverted. After the gate passed, the one card it unblocks, OP08-043 Edward.Newgate, was scripted (step d).

## The rulings, first

| Entry | Says | Settles |
| --- | --- | --- |
| `qa_op08.txt`, OP08-043, first row (Q9) | A Character with [Rush] that the opponent plays on their next turn, after the [On Play], can attack without trashing 2 cards | The selected set is fixed when the [On Play] resolves: the restriction is a modifier on each opponent Character on the field then |
| `qa_op08.txt`, OP08-043, second row (Q10) | With 3 or more Life when the [On Play] was activated, Life falling to 2 or less on the opponent's turn does not make the restriction apply | The Life check is read only at the [On Play] (`conditions` of the auto) |
| `qa_op11.txt`, OP11-058 Monkey.D.Luffy (Q29) | With Newgate's [On Play] active and 6 cards in hand, Luffy ("cannot attack with 5 or more cards") cannot attack by trashing 2 | The trash does not happen before the attack is legal: Luffy's own restriction is checked first. Consistent with a cost paid as the attack is declared |

No row says when the 2 cards are trashed or whether an attack with 0 or 1 card in hand is legal. That is reading R4 of the audit, taken as written (below).

## The primitive

| Part | What |
| --- | --- |
| DSL (`cards/src/dsl.ts`) | `Restriction` gains `{ attackCost: Cost[] }`: each attack by the restricted Leader or Character costs its controller these costs. `you` in a cost is the restricted card's controller |
| Validator (`cards/src/dsl-validate.ts`) | `IMPLEMENTED.restrictions` gains `attackCost`; `restriction()` accepts it only as a non-empty list of `{ trash: { from: 'hand', owner: 'you', pick: { exactly: N } } }` (other costs, a chooser, a field trash are refused); only on a Leader or Character target; refused in a `permanent` (implemented as a timed `restrict` action only) |
| State (`engine/src/state.ts`) | Modifier kind `attackCost` whose `ab` is an `activate` ability (id `mod-<id>`, as D6's replacements) with the costs and an empty effect; `amount` is the number of hand cards, for the log. A new frame `{ f: 'attack', attacker, target, player }` |
| Runtime (`engine/src/effects/run.ts`) | The `restrict` branch makes that modifier on each card the selector matches at resolution (`select` with no pick takes all) |
| Derive (`engine/src/derive.ts`) | `Derived.attackCosts` (the modifier ids); `attackCostOf(s, id)` collects their costs |
| Legality (`engine/src/actions.ts`) | `checkAttack` refuses the attack while `payable` fails for the attacker's controller ("can attack only if you trash 2 cards from your hand, and you can't."), after `cannotAttack` and `cannotBeRested`, so Luffy's own restriction wins (OP11-058 Q29) |
| Flow (`engine/src/flow.ts`) | The attack action goes through `beginAttack`: with no attack cost it declares at once (the old code, moved into `declareAttack`); otherwise it pushes the `attack` frame and, above it, one effect frame per modifier whose ability is the `mod-<id>` (found by `abilityOf`, as replacements are); the controller picks the cards (a `cost` choice), they are trashed with `reason: 'cost'` (so `trashedFromHand` watchers see a cost), then `runAttack` declares the attack: rest, `AttackDeclared`, battle, [When Attacking]. If the attacker left the field or was rested in between, no attack happens |
| View (`engine/src/queries.ts`, `engine/src/api.ts`) | `CardView.attackCost` / `ViewCard.attackCost`: `{ text: 'trash 2 cards from your hand', hand: 2 }` while it applies; public |
| App (`app/src/play/game/text.ts`) | Log words for the modifier: "can attack only by trashing 2 cards from hand" |
| AI (`ai/src/search/heuristic.ts`) | The search sees the attack in `legalActions` and the payment as an ordinary cost choice, so it uses or avoids the paid attack by its outcome. `threatMargin` counts a taxed Character as an attacker only while the hand can still pay for it (a Character with no tax counts as before) |

## Planted test

`engine/test/cards/op08-wave/g1-attack-cost.test.ts` (6 tests, an [Activate: Main] on the vanilla OP02-060 restricting the opponent's Characters): validation (refused shapes); with 1 card in hand the Character has no attack, the Leader does, and `whyNot` and the view name the price; with 2 the controller picks 2, both are trashed before `AttackDeclared`; the payment comes before [When Attacking]; a Character played later attacks freely (Q9); the restriction ends after the opponent's next turn.

Reverted (all of `cards/src`, `engine/src`, `ai/src`, `app` restored to `main`): 4 of 6 fail (the last two are controls and pass either way). With only the legality check disabled: 1 fails. With the attack declared before the payment: 1 fails.

## OP08-043 Edward.Newgate

Text checked by hand against the official card list (series 569108) on 2026-12-18: it matches the data once the "Whitebeard Piratess" patch is applied. `cards/overrides/OP08-043.json` is `verified: true` and keeps its `textPatches`. Script `cards/effects/OP-08/OP08-043.ts`: [On Play] with `conditions` (Leader `typeIncludes` Whitebeard Pirates, Life <= 2), `restrict` on all opponent Characters, `attackCost` trash exactly 2 from hand, `untilEndOfOpponentsNextTurn`. Tests `engine/test/cards/OP08-043.test.ts` (6): the tax paid; no attack with 1 card in hand, Leader unaffected; 3 Life, then 2 (Q10): nothing; another Leader: nothing; a Character played later attacks freely (Q9); it ends after the opponent's next turn.

## Readings taken

- **R4 (audit)**: the trash is a cost the attacking player pays at each attack, as it is declared and before [When Attacking]; with fewer than 2 cards in hand the Character cannot attack. *Alternative*: the attack is declared first and the trash happens afterwards like a [When Attacking] effect, so an attack with 0 or 1 card in hand is legal and trashes what it can.
- **Pending effects during the payment**: an auto that fires on the trash (a `trashedFromHand` watcher) resolves before the attack is declared, since the attack is declared after the payment frames. *Alternative*: it waits until after the declaration. No scripted card makes the two orders differ today.
- **Two Newgates**: two restrictions on one Character are two prices: 4 cards each attack (each "whenever they attack" is its own condition). *Alternative*: the same condition twice is paid once.
- **The prompt's source** is the restricting card (Newgate), as the cost is its condition; the chooser is the attacker's controller.

## Results

`ENGINE_VERSION` stays as it was and the goldens are not re-recorded: no recorded game can play out differently. Every attack without an `attackCost` modifier takes the same path as before (`declareAttack` is the old code moved), the new modifier is made only by the new restriction, which only OP08-043 uses, and a record holding OP08-043 already carries a different per-game scripts hash (`scriptsVersionOf`). The heuristic change is a no-op without the modifier.
