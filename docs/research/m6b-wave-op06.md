# OP-06 engine wave: what was built

Deliverable of the OP-06 engine wave (runbook `docs/runbooks/new-set.md` step c) for the four gaps of the OP-06 audit ([m6b-audit/OP-06.md](m6b-audit/OP-06.md) section 3), all size S: **OP-06-G1** a move cost that takes either player's Character or Stage to its owner's deck, **G2** cards shuffled into a deck ("your opponent returns all cards in their hand to their deck and shuffles their deck"), **G3** a player restriction "you cannot attack a Leader during this turn", **G4** a permanent "this Character can also attack your opponent's active Characters". The method is the one of [the OP-08 wave](m6b-wave-op08.md) and [the OP-07 wave](m6b-wave-op07.md): the official ruling first, then a DSL type, validator rules, a runtime path, a planted test on vanilla test cards that fails with the implementation reverted. After that, the seven cards the wave unblocks were scripted (step d): OP06-026, OP06-043, OP06-047, OP06-102, OP06-110, OP06-111, OP06-114.

## The rulings, first

| Entry | Says | Settles |
| --- | --- | --- |
| `qa_op06.txt` Q19 (OP06-043) | The [Activate: Main] cannot be used when neither your field nor your opponent's has a Character with a cost of 2 or less | G1: either player's Character pays; with none the cost is unpayable and the ability is not offered |
| `qa_op06.txt` Q48, Q52, Q53 (OP06-102, -111, -114) | The opponent's Stage with a cost of 1 may be placed at the bottom of their deck | G1: the owner is "any", the card goes to its owner's deck |
| `qa_op06.txt` Q12 (OP06-026) | No Leader or Character of yours, the one set active included, may attack the opponent's Leader that turn | G3: a restriction on the player, not on the cards there when it resolves |
| `qa_op06.txt` Q13 (OP06-026) | The [On Play] may be used after you have already attacked the Leader | G3: nothing about earlier attacks; the restriction only bars later ones |

No row covers G2 (OP06-047 is banned and has no Q&A) or G4 (OP06-110 has none). Whether an opponent's protected card can pay G1, and whether the owner's watchers see it, is audit reading R4 (below).

## The primitives

| Gap | Part | What |
| --- | --- | --- |
| G1 | Validator (`cards/src/dsl-validate.ts`) | `fieldOrHand` takes a mode: a field move cost to a deck accepts `owner: 'any'` or `'opponent'` (Characters or Stage; "this card" stays `you`); still exactly 1 card, at the top or the bottom. The Life form (G61) keeps its rules |
| G1 | Derive (`engine/src/derive.ts`) | `moveCostBlocked(dv, owner, payer)`: an opponent's card with "cannot be removed by your opponent's effects" cannot pay (a cost is part of the effect, RL-16) |
| G1 | Runtime (`engine/src/effects/run.ts`, `eval.ts`) | `fieldCost` already pushed a `remove` frame with cause `{ kind: 'cost', by: payer }` and sent a card to its owner's deck; its selection now leaves out blocked cards for a deck move (`restrict`), and `payable` counts only payable cards, so the ability is not offered with none (Q19). `costText` names "the owner's deck" |
| G1 | Flow (`engine/src/flow.ts`) | A `leaveField` replacement with `cause: 'opponentEffect'` and a `removed` watcher with `cause: 'opponentEffect'` now count the opponent's cost as the opponent's effect (`byOpponentEffect`), as `cannotBeRemovedByOpponentEffects` already did (M6b-Q78). Before this wave only OP09-101's Life cost could move an opponent's card as a cost |
| G2 | DSL (`cards/src/dsl.ts`) | `Dest.position` gains `'shuffle'`: into the owner's deck, which is then shuffled |
| G2 | Validator | `'shuffle'` only with `zone: 'deck'`, only from a hand or a trash (an effect `move` or a `move` cost; a field card goes to an end) |
| G2 | Runtime (`run.ts` `shuffleIn`) | The cards move in card id order, a hand card unrevealed (the projection then names no card to the other player), to the top; then each deck the selector names is shuffled with the seeded RNG (`shuffleDeck`), even with no card moved (the text shuffles). No order is asked. The shuffle ends what anyone knew of that deck. Used by both the effect `move` and the `move` cost, so OP-05-G5 (OP05-080, "return 20 cards from your trash to your deck and shuffle", a cost) needs only its script |
| G3 | DSL | `cannotAttackTarget` documented as a player restriction too (`restrict` with `target: 'you'`) |
| G3 | Validator | A player-target `restrict` accepts `{ cannotAttackTarget: Filter }`; a permanent still cannot restrict a player |
| G3 | State, runtime | Modifier kind `playerCannotAttackTarget` on the player's Leader (as `cannotPlay`), made by the player branch of `restrict` (`run.ts`) |
| G3 | Legality (`engine/src/actions.ts`, `eval.ts`) | `checkAttack` refuses any attacker of that player whose target matches (`attackBarredForPlayer`), after the card's own `cannotAttackTarget`. A Character played later is covered (Q12) |
| G3 | App (`app/src/play/game/text.ts`) | Log words for the modifier: "your cards cannot attack some cards" |
| G4 | DSL | `Continuous` gains `{ canAttackActive: { target: Selector } }` |
| G4 | Validator | `IMPLEMENTED.continuous` gains it; the target is a Leader or Character, no pick or chooser |
| G4 | Layers (`engine/src/effects/layers.ts`) | At the restriction stage, the matched cards get the `attackActive` modifier the timed form (G32) makes, while the ability's conditions (`donGiven: 2`) hold. `derive` and `checkAttack` already read it |
| G4 | Hidden-zone walk (`cards/src/hidden.ts`) | Reads the selector (field cards) |

## Planted tests

`engine/test/cards/op06-wave/` (21 tests on vanilla cards with planted abilities):

- `g1-move-cost-either-owner.test.ts` (6): validation (`any` and `opponent` accepted; "topOrBottom", 2 cards, the Life form with `any` refused); the opponent's Stage pays and goes to the bottom of their deck; with one on each side the controller chooses and their own goes to their own deck; not legal with no matching card on either field, a cost-2 Stage not matching; an opponent's Stage under "cannot be removed by your opponent's effects" cannot pay (its owner's own payment can); the owner's "removed by your opponent's effect" watcher fires.
- `g2-shuffle-into-deck.test.ts` (6): validation (refused from the field and into a trash); the hand goes in, nothing is asked, the other player's events name no card, the deck is shuffled, 5 are drawn; the order follows the seed and the cards do not just sit on top; a hand revealed then shuffled in is forgotten; an empty hand still shuffles and draws; the cost form from a trash (OP05-080 shape).
- `g3-player-cannot-attack-target.test.ts` (5): validation; a control before it resolves; after it neither the Leader nor the Character may attack the Leader while a rested Character stays a target; a Character played afterwards (given [Rush]) is covered (Q12); it ends with the turn.
- `g4-permanent-attack-active.test.ts` (4): validation (a pick, a Stage refused); with 2 DON!! it may attack an active Character; with 1 it may not, rested Characters and the Leader stay legal; the Leader gains nothing.

Reverted (all of `engine/src` and `cards/src` restored to the branch base, the tests kept): 16 of 21 fail. The 5 that pass either way are the controls (G3 before it resolves and after the turn, G4 with 1 DON!! and for the Leader) and the G2 knowledge test (a card moved out of a hand was already forgotten). With only `run.ts` reverted, the 3 G2 runtime tests that depend on the shuffle-in fail.

## The seven cards

Texts are the verified ones in `cards/data`. OP06-047 and OP06-102 had no verified override: both were read against their Limitless pages on 2026-12-18 and match the data (OP06-102 with the [Trigger] the audit restored), so `cards/overrides/OP06-047.json` (new) and `OP06-102.json` are now `verified: true`. Scripts in `cards/effects/OP-06/`, tests in `engine/test/cards/`.

| Card | Script | Tests |
| --- | --- | --- |
| OP06-026 Koushirou | [On Play] set active up to 1 own <Slash> Character with a cost of 4 or less; then `restrict` player `you` `cannotAttackTarget` Leader, this turn | 4: candidates; Q12; nothing set active still restricts, and it ends with the turn; Q13 |
| OP06-043 Aramaki | [Blocker]; [Activate: Main] [Once Per Turn] costs trash 1 from hand and move exactly 1 Character (owner any, cost <= 2) to the owner's deck bottom: +3000 this turn | 6: [Blocker]; the opponent's Character pays; your own pays, a cost-3 one is not a candidate; Q19; empty hand; [Once Per Turn] |
| OP06-047 Charlotte Pudding | [On Play] the opponent's whole hand `to: { zone: 'deck', position: 'shuffle' }`, then the opponent draws 5 | 3: the move is unseen by you and named for its owner, the shuffle, the draw; an empty hand (R9); your own hand untouched |
| OP06-102 Kamakiri | [Activate: Main] [Once Per Turn] cost move exactly 1 Stage (owner any, cost 1) to the owner's deck bottom: K.O. up to 1 opponent Character with a cost of 2 or less; [Trigger] with 2 or less Life, play this card | 4: Q48; your own Stage, [Once Per Turn]; no cost-1 Stage; [Trigger] |
| OP06-110 Nekomamushi | permanent [DON!! x2] `canAttackActive` self; [Trigger] with the opponent at 3 or less Life, play this card | 4: 2 DON!!; 1 DON!!; the Leader gains nothing; [Trigger] |
| OP06-111 Braham | as OP06-102, the effect rests up to 1 opponent Character with a cost of 4 or less | 4: Q52; your own Stage, [Once Per Turn]; no cost-1 Stage; [Trigger] |
| OP06-114 Wyper | [On Play] cost move exactly 1 Stage (owner any, cost 1) to the owner's deck bottom: look at 5, reveal up to 1 [Upper Yard] or {Shandian Warrior} card to hand, the rest to the bottom in any order | 4: Q53; your own Stage; the cost declined; no Stage, nothing happens |

The Q&A ledger `docs/research/qa-audit/qa_op06.json` rows Q12, Q13, Q19, Q48, Q52 and Q53 are now `tested`; no other ruling names these cards.

## Readings taken

Logged in `docs/OPEN-QUESTIONS.md` § "Readings taken (every-card project)":

- **OP06-043, -102, -111, -114 (audit R4)**: either player's card; the cost is part of the effect, so an opponent's card that "cannot be removed by your opponent's effects" cannot be chosen and the owner's "removed by your opponent's effect" watchers and replacements see it. *Alternative*: a cost is not an effect. The Life form of OP09-101 (G61) keeps M6b-Q78, where the protected card may be chosen and the cost then fails; the end state is the same (nothing moves, the effect does not resolve), only the [On Play] is still asked there.
- **OP06-047 (audit R9)**: the deck is shuffled and 5 cards are drawn even with an empty hand; the hand cards are not revealed. *Alternative*: none found.
- **OP06-026**: the restriction applies even when nothing was set active. *Alternative*: only when a Character was set active.

## Other changes on this branch

- `engine/test/cards/m6b-w5/g47-cannot-attack-target.test.ts`: the assertion that a player-target `cannotAttackTarget` is refused now expects it to validate (G3).
- `engine/test/cards/OP14-115.test.ts`: its Leader, OP07-038 Boa Hancock, was scripted by the OP-07 set and now offers its own draw when the Character is K.O.'d by your effect; the test declines it. It failed on the merged base before this wave.
- Five unused imports and 50 files' Prettier formatting from the merged OP-06 and OP-07 branches, so `npm run lint` passes.

## Results

The Play route was measured at 217.0 KB gzip before the last merge of main; the m6b review measured it at the batch head as 222,210 bytes gzip, 2 bytes over its 217 KB cap (222,208), so `scripts/bundle-budget.ts` failed (review R2; being fixed separately, not in this wave). The next wave that adds engine code will likely need a saving or a raise.

`ENGINE_VERSION` stays as it was and the goldens are not re-recorded: no recorded game changes (the golden and record tests pass unchanged). The new destination, continuous form and player restriction are used only by the new scripts; a move cost on your own card is selected and paid as before (the protection filter only ever leaves out an opponent's card); the watcher and replacement change matters only when a cost moves an opponent's card, which before this wave only OP09-101 did, and no recorded game has OP09-101 meet such a watcher; and a record holding one of the seven cards carries a different per-game scripts hash (`scriptsVersionOf`).

Gate in the worktree: `npm run typecheck`, `npm run lint`, `npm test` (41,479 passed; the one failure of the first run, `ai/test/lethal-bound.test.ts` planting on OP06-108, which the OP-06 set has since scripted, was moved to the unscripted [Blocker]-only EB01-017 and passes), `npm run build`.
