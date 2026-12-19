# OP-05 engine wave: what was built

Deliverable of the OP-05 engine wave (runbook `docs/runbooks/new-set.md` step c) for the six gaps of the OP-05 audit ([m6b-audit/OP-05.md](m6b-audit/OP-05.md) section 3): five S and one L. The method is the one of [the OP-06 wave](m6b-wave-op06.md): the official ruling first, then a DSL type, validator rules, a runtime path, a planted test on vanilla test cards that fails with the implementation reverted, then the card. The wave also brings in the two cards the scripting batch parked (OP05-100, OP05-111) and settles the two independent-test disagreements of the batch.

## The rulings, first

| Entry | Says | Settles |
| --- | --- | --- |
| `qa_op05.txt` Q47 (OP05-001) | OP01-094 Kaido's [On Play] would K.O. two of your 5000-power Characters: both stay with −1000, or both are K.O.'d | G1: one replacement answers for the whole event and its payload acts on every card it kept |
| Q1, Q2 (OP05-001) | A 4000-base Character raised to 5000 in the Counter Step is covered; declining does not use the [Once Per Turn] | the script (power read at the K.O.; the existing decline path) |
| Q19, Q20 (OP05-040) | The [End of Your Turn] K.O. works without a Doflamingo Leader; with 10 DON!! it always activates | the script (mandatory, the condition is only the Leader's for the permanent half) |
| Q45 (OP05-107) | A [Trigger] card that adds itself to the hand (ST09-002) does not count | G4: only a move straight from Life to the hand |
| Q41 to Q43 (OP05-100) | Your own effect may be replaced; OP01-047 Law's cost is then not paid; [Rush] is not negated by Luffy | the parked script, unchanged |
| QA-OP06 Q61 (OP06-116) | Bandai quotes Reject's last bullet with its own-line "Then" | the OP05-096 disagreement (below) |

No row covers G2's permanent half, G3, G5 or G6 (OP05-119 has no Q&A); those are the audit's readings R5, R19, R18.

## The primitives

| Gap | Part | What |
| --- | --- | --- |
| G1 | Flow (`engine/src/flow.ts`, `applyReplacement`) | The `{ ref: 'replaced' }` binding of a K.O./removal replacement's payload is the first card and its `groupMates`, not the first card only. OP11-101's payload (to Life) never has mates, so it still moves one card |
| G2 | DSL, validator | `Continuous` gains `{ skipRefresh: { target: Selector } }` (field zones, no pick or chooser); in `IMPLEMENTED.continuous`; `hidden.ts` reads the selector |
| G2 | Layers, derive, Refresh (`layers.ts`, `derive.ts`, `ops/index.ts`) | At the restriction stage the matched cards get the `skipRefresh` modifier the timed form (OP13-040) makes, while the conditions hold; `derive` exposes `noRefresh` from either; `untapAll` reads `deriveLive(...).noRefresh` at the Refresh Phase, so the cost is the cost then |
| G3 | DSL, validator | `AutoTiming` gains `{ event: 'drawn'; owner; outsideDrawPhase?: true }` |
| G3 | Ops, flow | `draw()` calls `hooks.drawn` once per instruction that drew at least one card; the watcher skips the Draw Phase's draw (`phase === 'draw'`) with `outsideDrawPhase` |
| G4 | DSL, validator | `lifeRemoved` gains `to?: 'hand'` |
| G4 | Ops, flow | `moveCard` passes the destination to `hooks.lifeRemoved`; a [Trigger] card goes Life → resolving → hand, so it never matches (Q45) |
| G5 | none | OP-06 wave G2's positionless deck move already had the cost form (`placeHandTrash` → `shuffleIn`); only the script and a shape test |
| G6 | DSL, validator | `Action` gains `{ extraTurn: true }` |
| G6 | State (`state.ts`) | `extra?: { owed, turns, current }`, absent until an extra turn is granted (so a game without one keeps its state and hash); `turnsOf(s, p)` gives a player's turn count from parity, or from `extra.turns` once it exists |
| G6 | Runtime (`run.ts`) | `extraTurn` pushes the controller onto `owed` and emits `ExtraTurnGranted` |
| G6 | Turn hand-off (`flow.ts` `endPass`) | The next turn player is the first `owed` player, or the other player; `turns` and `current` follow. The extra turn runs every phase (Refresh, Draw, DON!!) as any turn |
| G6 | Parity replaced | `turnIndex` (`eval.ts`) and `firstTurnOf` (`actions.ts`) read `turnsOf`; `scenarioOf` refuses a position with `extra` (`NotExpressible('extra-turn')`: a scenario's turn parity cannot say whose turn it is); `determinize` and the summary hash carry `extra` |
| G6 | Durations | "Until the end of your next turn" (OP-07 G1) is now `untilEndOfPlayersNextTurn { player, after }`, read by whose turn it is (it was a turn number + 2). The others already were: "until the end of your opponent's next turn" ends at the first later turn of the opponent, "until the start of your next turn" and "will not become active in your next Refresh Phase" at the controller's next turn, the extra turn included |
| G6 | Views and app | `turn.extra` in `queries.turn` and the player view while an extra turn is under way; `TurnStarted.extra`; the log says "Will take an extra turn after this one" and "Turn N · player · extra turn"; the banner adds "(extra turn)" |
| Parked cards | Checker (`cards/src/optional-cost.ts`) | A replacement unit may say "would leave the field"; "You may play 1 [X] from your hand:" is exempt from "a 'you may ... :' clause needs a script cost" only when the script opens with a `may` whose one step plays from your hand, followed only by `ifDid` steps |

## Planted tests

`engine/test/cards/op05-wave/` (29 tests on vanilla cards with planted abilities):

- `g1-replaced-names-every-card.test.ts` (3): two matching Characters in one K.O., answered once, both −1000; declined, both K.O.'d; one K.O., one card (control).
- `g2-permanent-skip-refresh.test.ts` (4): validation (a pick and a hand target refused); the opponent's cost-5 Character stays rested in their Refresh Phase while the cost-6 one refreshes; yours too, with your Leader and DON!! refreshed; the condition false (control).
- `g3-drawn-watcher.test.ts` (6): validation; "draw 2" is one event; the Draw Phase draw skipped with `outsideDrawPhase` (control), counted without it; an opponent's effect that makes you draw counts; their own draw does not (control).
- `g4-life-to-hand-watcher.test.ts` (5): validation; damage to hand and a `lifeToHand` cost fire it; a Life trash and a [Trigger] that adds itself (Q45) do not.
- `g5-trash-shuffle-cost.test.ts` (3): validation; with N cards, no order asked, trash emptied, the deck order follows the seed; with N − 1 not payable. No runtime change: these pass either way.
- `g6-extra-turn.test.ts` (8): validation; the controller takes turn 4 with refresh, draw and 2 DON!!, then the opponent; no extra turn (control); "until the end of your opponent's next turn" lasts through the extra turn and the opponent's turn after it; "until the start of your next turn" ends at the extra turn; "until the end of your next turn" ends with the extra turn; `turnIndex` counts the extra turn; two extra turns in a row.

Reverted (all of `engine/src` and `cards/src` restored to the commit before the gap, the tests kept): G1 1 of 3 fail, G2 3 of 4, G3 4 of 6, G4 3 of 5, G6 7 of 8; the ones that pass are the controls (and G4's two positive cases, which the old untargeted `lifeRemoved` also fired). The checker's planted tests (`cards/test/optional-cost.test.ts`, 3) fail 2 of 3 with `optional-cost.ts` reverted, and so do the OP05-100 and OP05-111 rows of the registry sweep.

## The cards

Scripts in `cards/effects/OP-05/`, tests in `engine/test/cards/`. OP05-040 and OP05-080 had `verified: false` overrides from the audit; both were read by hand against the official card list on 2026-12-18 (text, types and the restored [Double Attack] match) and are now `verified: true`.

| Card | Script | Tests |
| --- | --- | --- |
| OP05-001 Sabo (G1) | replacement, [DON!! x1] [Opponent's Turn] [Once Per Turn], optional: a K.O. of your 5000+ power Character; payload −1000 this turn to `{ ref: 'replaced' }` | 8: Q47 both kept; Q47 declined; Q1; Q2; under 5000; no DON!!; [Once Per Turn]; your own turn |
| OP05-040 Birdcage (G2) | permanent if Leader [Donquixote Doflamingo]: `skipRefresh` all Characters cost <= 5 (both players); [End of Your Turn] with 10 DON!! on the field K.O. all rested cost <= 5, then trash this Stage | 7: both Refresh Phases; another Leader; cost read at the Refresh; Q19/Q20; 9 DON!!; R5 |
| OP05-053 Mozambia (G3) | [Your Turn] [Once Per Turn] `drawn` outside the Draw Phase: +2000 this turn | 5 |
| OP05-107 Lieutenant Spacey (G4) | [Your Turn] [Once Per Turn] `lifeRemoved` to hand: +2000 this turn | 6, Q45 included |
| OP05-080 Elizabello II (G5) | [When Attacking] [Once Per Turn] cost: 20 from your trash to your deck, shuffled: [Double Attack] and +10000 this battle | 6: 20 cards, 2 damage and the gains end with the battle, 22 cards (choose 20), 19 cards, declined, seed |
| OP05-100 Enel (parked) | the batch's script, unchanged | 7, Q41 to Q43 |
| OP05-111 Hotori (parked) | the batch's script, unchanged | 5 |
| OP05-119 Monkey.D.Luffy (G6) | [On Play] DON!! −10: your other Characters to the deck bottom (you order them), then `extraTurn`; [Activate: Main] [Once Per Turn] rest 1 DON!!: add up to 1 DON!! active | 6: the full On Play and the extra turn's phases, R18 with no other Character, declined, the [Activate: Main], the −2000 "until the end of your opponent's next turn" through the opponent's turn after the extra turn, and a full game from `createGame` (Luffy at 10 DON!!, extra turn 11, the opponent's turn 12, p1 wins on turn 15; invariants after every action; the record replays to the same summary hash) |

The Q&A ledger `docs/research/qa-audit/qa_op05.json` rows Q1, Q2, Q19, Q20, Q41 to Q43, Q45 and Q47 are now `tested`.

## Disagreements settled

| Test | Outcome |
| --- | --- |
| `engine/test/independent/cards/OP05-087.test.ts` "choosing my [Fukurou]" (g3) | **The engine was right; the test changed.** OP03-088 Fukurou is not scripted on this branch (OP-03 comes later), so its "cannot be K.O.'d by effects" did not exist. A cost K.O. already respects that protection (a cost is part of the effect; the author test's Q32 plants it). The test now plants Fukurou's printed text with `withAbilities` and is `it`. |
| `engine/test/independent/cards/OP05-096.test.ts` "mode 1 does not draw" (g4) | **The test was right; the script changed.** The official card list prints the "Then" on its own line after the three bullets, the layout of OP06-116 Reject, whose official Q&A (QA-OP06 Q61) quotes the last bullet with its "Then" (review m6b-OP-06 R1). With no OP05-096 ruling, the draw now closes the third mode only. The test is `it`; the author test now checks no draw after mode 1, a draw after mode 3, and a draw after mode 3 with nothing placed. The reading is in `docs/OPEN-QUESTIONS.md` (alternative: after any mode). |

## Readings taken

Logged in `docs/OPEN-QUESTIONS.md` § "Readings taken (every-card project)": OP05-040 (R5), OP05-053 (R19), OP05-107 (R20), OP05-119 (R18), and the changed OP05-096 row. OP05-100 and OP05-111 rows now point at their tests.

## Results

ENGINE_VERSION 0.5.23: the duration of "until the end of your next turn" is stored differently (OP-07 G1 cards), and the turn hand-off, `turnIndex` and the first-turn check now read the turn count; goldens and drill banks regenerated. See the gate figures in the commit and `docs/STATUS.md`.
