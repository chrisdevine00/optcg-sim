# OP-07 engine wave: what was built

Deliverable of the OP-07 engine wave (runbook `docs/runbooks/new-set.md` step c) for the four gaps of the OP-07 audit ([m6b-audit/OP-07.md](m6b-audit/OP-07.md) section 3), all size S: **OP-07-G1** the duration "until the end of your next turn", **G2** "your opponent reveals their hand", **G3** a replacement payload that rests an opponent's Character, **G4** a `rested` watcher that counts a rest paid as a cost. The method is the one of [the OP-08 wave](m6b-wave-op08.md): the official ruling first, then a DSL type, validator rules, a runtime path, a planted test on vanilla test cards that fails with the implementation reverted. After that, the five cards the wave unblocks were scripted (step d): OP07-018, OP07-029, OP07-031, OP07-090, OP07-099.

## The rulings, first

| Entry | Says | Settles |
| --- | --- | --- |
| `qa_op07.txt` Q5 (on OP07-002 Ain) | A +2000 from KEEP OUT given on the Ain player's turn to the opponent's Hack lasts until the end of the KEEP OUT player's next turn, so Hack is 7000 again on that turn | G1: given on the opponent's turn, the buff lasts through the controller's next turn and ends at its End Phase |
| `qa_op07.txt` Q22 (OP07-090) | The card the opponent draws after Morgans' reveal is not revealed | G2: only the cards in the hand when the reveal resolves are shown |
| `qa_op07.txt` Q12 (OP07-029) | With no active opponent Character, Hawkins's [Once Per Turn] cannot be used to stay on the field | G3: the payload is a payable cost, so the replacement is impossible (CR 8-1-3-4-5) and not offered |
| `qa_op07.txt` Q33 (OP07-029) | It cannot be used by resting an opponent Character that cannot be rested | G3: a Character that cannot be rested is not a candidate |
| `qa_op07.txt` Q13 (OP07-031) | Resting your own Character to pay "[Activate: Main] Rest this Character:" activates Bartolomeo | G4: a rest paid as a cost is a rest by the payer's effect |

No row covers "until the end of your next turn" given on the controller's own turn, whether Hawkins's rest is an effect (for watchers and "cannot be rested by your opponent's effects"), whether Bartolomeo counts the opponent's Characters, or how long Morgans' revealed cards stay known. Those are readings (below).

## The primitives

| Gap | Part | What |
| --- | --- | --- |
| G1 | DSL (`cards/src/dsl.ts`) | `Duration` gains `'untilEndOfYourNextTurn'` |
| G1 | Validator (`cards/src/dsl-validate.ts`) | `DURATIONS` accepts it everywhere a duration is read |
| G1 | Runtime (`engine/src/effects/run.ts`) | `duration()` maps it to the existing state kind `{ kind: 'untilEndOfTurn', turn }` with `turn` = this turn + 1 when given on the opponent's turn, + 2 on the controller's own turn; `endsAtEndPhase` (`flow.ts`) already ends it at 6-6-1-2 of that turn |
| G2 | DSL | `Action` gains `{ revealHand: 'opponent' }` |
| G2 | Validator | `IMPLEMENTED.actions` gains `revealHand`; only `'opponent'` is accepted |
| G2 | Runtime (`run.ts`) | Every card in the opponent's hand at resolution gets a `CardRevealed` (reason `effect`, `from: 'hand'`, `owner`), emitted in card id order, and is marked known to the controller (`markKnown`); `known` already forgets a card when it moves, so a card drawn later is not among them |
| G2 | Projection (`engine/src/project.ts`) | `viewOrder`: in the other player's hand the cards the viewer knows come right after a card being played, in card id order, then the unknown placeholders. The view's `known` map, its zones and the search skeleton (`determinize.ts`) all read this order, so a position says nothing about when a card came into the hand (ADR 0005) |
| G2 | Hidden-zone walk (`cards/src/hidden.ts`), AI (`ai/src/search/lethal/`) | `revealHand` counts as reading a hidden zone (the conservative side); it is an idle, Life-safe and neutral op for the lethal search |
| G3 | Derive (`engine/src/derive.ts`) | `restCostBlocked(dv, owner, payer)`: your own card pays as a cost (`restBlocked(..., 'cost')`); an opponent's card is rested by the payer's effect (`restBlocked(..., 'effect', payer)`), so "cannot be rested by your opponent's effects" stops it |
| G3 | Runtime | `selectRest` (role `cost`) and `payable`'s rest needs (`engine/src/effects/eval.ts`) filter with `restCostBlocked`, so the replacement is offered only when an opponent Character can be rested (`possible()` in `flow.ts` already asks `payable` for a cost payload); the payer rests an opponent's card with `rest(d, id, 'effect', payer, source)`, so watchers see a rest by the payer's effect; `costText` names "your opponent's Character" |
| G3 | Validator | A rest cost with `owner: 'opponent'` is accepted only inside a replacement's `instead`, and only from `characters` |
| G4 | DSL | The `rested` timing gains `includeCosts?: true` (as `trashedFromHand` has) |
| G4 | Validator | `includeCosts` belongs to `rested` (and `trashedFromHand`), must be `true`, and needs a `by` |
| G4 | Runtime (`flow.ts` `hooks.rested`) | With `includeCosts`, a `reason: 'cost'` rest matches `by` and `sourceFilter` as a rest by the payer's effect. Every rest cost now reports its payer and paying card (`restSelf` and `rest` costs in `run.ts`), which changes nothing for a watcher without `includeCosts`. Opt-in, so OP10-036, PRB02-009 and OP14-070 keep their reading until M6b-Q41 is settled (Q13 is evidence for it) |

No app change was needed: the log already words a `CardRevealed` ("Reveal X"), and modifier durations are not shown in words.

## Planted tests

`engine/test/cards/op07-wave/` (20 tests on vanilla cards with planted abilities):

- `g1-until-end-of-your-next-turn.test.ts` (4): validation; given on the opponent's turn (an [On Your Opponent's Attack] probe) it holds through the controller's next turn and is gone after its End Phase; given on the controller's own turn it holds through the opponent's turn and the controller's following turn; a "during this turn" control.
- `g2-reveal-hand.test.ts` (4): validation; the controller's view knows exactly the cards that were in the hand, in card id order, the drawn card is a hidden position in the view and in the search skeleton, the projected events name the revealed cards and not the draw, the owner's view is unchanged; the cards stay known across turns and are forgotten when they move; an empty hand reveals nothing.
- `g3-rest-opponent-instead.test.ts` (6): validation (refused outside a replacement and on the DON!! area); offered and paid with an active opponent Character; not offered with none or only rested ones; a Character under "cannot be rested by your opponent's effects" is not a candidate; the opponent's own "would be rested by your opponent's Character's effect" replacement is not offered; an opponent-side "rested by your opponent's effect" watcher fires.
- `g4-rested-cost.test.ts` (6): validation; a `restSelf` activation cost fires the watcher; a "rest 1 of your Characters" cost too; without `includeCosts` it does not (control); an attack's rest does not (control); the other player's "your effect" watcher does not count your cost, their "opponent's effect" one does.

Reverted (all of `engine/src`, `cards/src`, `ai/src` restored to `main`, the tests kept): 13 of 20 fail. The 7 that pass either way are the controls and the cases the old code already got right (no opponent Character, an empty hand, the plain offer, the opponent's rest replacement not offered). With only the `viewOrder` change reverted, 2 of the 4 G2 tests fail (the known positions follow hand order).

## The five cards

Texts are the verified ones in `cards/data` (overrides `verified: true`; OP07-018's carries the "KEEP OUT" name fix). Scripts in `cards/effects/OP-07/`, tests in `engine/test/cards/`.

| Card | Script | Tests |
| --- | --- | --- |
| OP07-018 KEEP OUT | [Counter] +2000 `untilEndOfYourNextTurn` on up to 1 own {Revolutionary Army} Character; [Trigger] activates the [Counter] | 5: only a {Revolutionary Army} Character can be chosen; on the opponent's turn the +2000 lasts through your next turn (Q5); the [Trigger] does the same; with no target no choice; not playable in the Main Phase |
| OP07-029 Basil Hawkins | permanent [Blocker] with a {Supernovas} Leader; replacement [Once Per Turn], optional, `leaveField` self by `opponentEffect`, `instead` rest exactly 1 opponent Character | 7: [Blocker] by Leader; the replacement offered and paid; the controller chooses, declining lets it go; Q12; Q33 (both "cannot be rested" and "by your opponent's effects"); not for your own effect or a battle K.O.; [Once Per Turn] |
| OP07-031 Bartolomeo | [Blocker]; auto [Your Turn] [Once Per Turn] `rested` any Character `by: 'yourEffect'`, `includeCosts`: draw 1, trash 1 from hand | 6: [Blocker]; Q13 (OP08-032's "rest this Character" cost); your effect resting an opponent's Character (ST29-002); [Once Per Turn]; an attack does not count; the opponent's effect on their turn does not |
| OP07-090 Morgans | [On Play] the opponent trashes exactly 1 from hand (they choose), `revealHand: 'opponent'`, then the opponent draws 1 | 5: the trash, the reveal (card id order) and the draw; Q22 (the drawn card is hidden in the view, the known map, the skeleton and the events); the cards stay known, the owner learns nothing; an empty hand; one card |
| OP07-099 Usopp | [Trigger] +2000 `untilEndOfYourNextTurn` on up to 1 own {Egghead} Leader or Character | 5: candidates; the +2000 lasts through your next turn; on the Leader; "up to 1"; no other text |

The Q&A ledger `docs/research/qa-audit/qa_op07.json` rows Q12, Q13, Q22 and Q33 are now `tested`. Q5 is a row of OP07-002 (Ain), left `not-scripted` for that card; the KEEP OUT side of it is asserted in `OP07-018.test.ts`.

## Readings taken

Logged in `docs/OPEN-QUESTIONS.md` § "Readings taken (every-card project)":

- **OP07-029 (audit R2)**: the rest is an effect of Hawkins's controller: "cannot be rested by your opponent's effects" protects a Character (Q33 read broadly), "rested by your opponent's effect" watchers see it. As the price of the replacement it is paid in full: the opponent's own rest replacement (G37, PRB02-006) is not offered for it. *Alternative*: a cost invisible to "by effect" watchers, or a rest the opponent's replacement may stop.
- **OP07-031 (audit R4)**: either player's Character; your effects and your costs (Q13); an attack or a block is not an effect. *Alternative*: only your own Characters.
- **OP07-090**: the trash comes first; the controller knows each remaining card while it stays in that hand. *Alternative*: shown once, not remembered.
- **OP07-018, OP07-099**: "until the end of your next turn" given on your own turn lasts through the opponent's turn and ends at the End Phase of your following turn (Q5 covers only the opponent's turn). *Alternative*: it ends at the end of the turn it was given.

## Results

The Play route went from 215.9 KB to 216.2 KB gzip; its cap is raised from 216 to 217 KB (`scripts/bundle-budget.ts`, DECISIONS 2026-12-18).

`ENGINE_VERSION` stays as it was and the goldens are not re-recorded: no recorded game changes (the golden and record tests pass unchanged). The new duration, action and qualifier are used only by the five new scripts; a rest cost on your own card behaves as before (only the payer is now reported to the `rested` hook, which reads it only with `includeCosts`); `viewOrder` changes only when a player knows a card in the other's hand, which only `revealHand` makes; and a record holding one of the five cards carries a different per-game scripts hash (`scriptsVersionOf`).
