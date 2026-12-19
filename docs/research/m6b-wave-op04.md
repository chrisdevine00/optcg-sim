# OP-04 engine wave: what was built

Deliverable of the OP-04 engine wave (runbook `docs/runbooks/new-set.md` step c) for the four S gaps of the OP-04 audit ([m6b-audit/OP-04.md](m6b-audit/OP-04.md) section 3). Method as in [the OP-05 wave](m6b-wave-op05.md): the official ruling first, then a DSL type, validator rules, a runtime path, a planted test on vanilla cards, then the card. The other OP-04 cards are scripted on their own branches; this wave touches only these four cards, the DSL and the engine.

## The rulings, first

| Entry | Says | Settles |
| --- | --- | --- |
| `qa_op04.txt` Q34 (OP04-047) | Ice Oni attacks and wins: the K.O.'d Character is trashed, not placed at the deck bottom | G1: the other card must still be a Character on the field at the end of the battle (its K.O. gave it a new id) |
| Q44 (OP04-069) | The [Trigger] DON!! −1 cannot be used without playing the card | the script (the play is not optional) |

No row covers OP04-048 or OP04-086; G2, G3 and G4 rest on the audit's readings R22, R16 and R15 (logged in `docs/OPEN-QUESTIONS.md`).

## The primitives

| Gap | Part | What |
| --- | --- | --- |
| G1 | DSL, validator | `AutoTiming` gains `{ event: 'battleEnded'; battledWith: Filter }`; `event:battleEnded` in `IMPLEMENTED.timings`; `lki: 'subject'` is allowed when every timing is `cardPlayed` or `battleEnded` |
| G1 | Flow (`flow.ts` `runBattle` `end` step, `fireBattleEnded`) | Next to the engine-only `endOfBattle` fire: the attacker and the target, if still on the field, watch for each other; the other card must be a Character of the watcher's opponent still in the Character area and match `battledWith` (cost read then). The other card is the event's subject: `fire` now takes the subject as a card or a function of the watching card |
| G2 | DSL, validator | `koed` gains `inBattleWith?: 'self'`, only with `owner: 'opponent'` |
| G2 | Flow (`runKo`) | The `koed` matcher requires, with `inBattleWith`, a K.O. whose cause is `battle` and whose battle source (`f.src`, the attacker) is the watching card. A battle K.O. always comes from the attacker's win, so "battles and K.O.'s" is "attacks and wins" |
| G3 | DSL, validator | `Num` gains `{ attackerPower: true }` in `IMPLEMENTED.nums`, valid only where `attackerIs` is (every timing `onOpponentAttack`) |
| G3 | Eval (`eval.ts` `num`) | The current power of `s.battle.attacker`; 0 with no battle or once the attacker left the field. The script guards with `if: { attackerIs: … }` so a gone attacker sets nothing (R16) |
| G4 | none (script-side) | The audit read `moveCard` as rekeying every moved card; it rekeys only a card leaving the field (CR 3-1-6). A pickless `move` from the hand with `bind` keeps naming the cards in the deck, so `{ refCount }` after the shuffle is the number returned. The pattern and its trap (a move off the field leaves 0) are now in the `refCount` doc comment in `cards/src/dsl.ts` |

## Planted tests

`engine/test/cards/op04-wave/` (18 tests on vanilla cards with planted abilities):

- `g1-battle-ended.test.ts` (6): validation (no `battledWith`, `lki: 'subject'` on another timing refused); a lost attack on a cost-5 Character sends it to the deck bottom; cost 6 (control); a won battle leaves the K.O.'d card in the trash (Q34); an attack on the Leader (control); the watcher as the attack target.
- `g2-koed-in-battle.test.ts` (5): validation (no `owner: 'opponent'`, a bad value, on another event); the watcher wins a battle; another Character wins; an effect K.O.; without the qualifier both fire (control).
- `g3-attacker-power.test.ts` (3): validation (refused in [When Attacking] and [On Play]); 7000 base + 2 DON!! reads 9000; the value lasts past the battle and ends with the turn.
- `g4-refcount-after-move.test.ts` (4): validation; 3 from the hand and 2 from the trash into the deck draw 3 and 2; a move off the field reads 0 (the trap, pinned).

G1 to G3 fail without their runtime change (the timing never fires, the qualifier is ignored, the number is unknown); G4 passes on the old engine by design.

## The cards

Scripts in `cards/effects/OP-04/`, tests in `engine/test/cards/`. The four cards were read by hand against the official card list (series 569104) on 2026-12-19: name, stats, attribute, types, text and [Trigger] match `cards/data`. OP04-069's override (its name) is now `verified: true`; OP04-047, -048 and -086 have new `verified: true` overrides with that source.

| Card | Script | Tests |
| --- | --- | --- |
| OP04-047 Ice Oni (G1) | [Your Turn] `battleEnded` `battledWith` cost <= 5: move the subject to its owner's deck bottom | 5: lost attack on cost 5; cost 6; Q34; a blocker; the opponent's turn |
| OP04-048 Sasaki (G4) | [On Play] move the hand into the deck, shuffled, `bind`; draw `refCount` | 5: 4 returned and 4 drawn after the shuffle; hidden from the opponent; R15 empty hand; 1 returned; an empty deck loses after the draw |
| OP04-069 Mr.2.Bon.Kurei(Bentham) (G3) | [On Your Opponent's Attack] DON!! −1: if an attacker, `setBasePower` self `attackerPower` this turn; [Trigger] DON!! −1: play this card | 6: a buffed Character, a Leader, declined, lasts the turn (R16), Q44, no DON!! |
| OP04-086 Chinjao (G2) | [DON!! x1] `koed` opponent `inBattleWith: 'self'`: draw 2, trash 2 | 5: wins with DON!!; no DON!!; another attacker; an effect K.O.; a Leader attack |

The Q&A ledger rows QA-OP04 Q34 and Q44 are now `tested`.

## Results

`ENGINE_VERSION` stays as it was and the goldens are not re-recorded: no recorded game changes. The `battleEnded` fire matches only the new timing (and allocates nothing when no card has it); the `koed` qualifier and the number are used only by the new scripts; the `fire` subject change is a type widening. A record holding one of the four cards carries a different per-game scripts hash (`scriptsVersionOf`).
