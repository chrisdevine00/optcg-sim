# ST-10 to ST-14 engine wave (all ST-13): what was built

Deliverable of the ST-10 to ST-14 engine wave (runbook `docs/runbooks/new-set.md` step c) for the six gaps of the audit ([m6b-audit/ST-10-14.md](m6b-audit/ST-10-14.md) section 3), all on ST-13's Life cards: **G1** (M) face-up Life cards go to the deck bottom instead of the hand, **G2** look at all your Life cards and place 1 at the top of your deck, **G3** a cost trashing 1 card from the top or bottom of your Life, **G4** a cost turning any 1 face-up Life card face-down, **G5** a look at the deck that adds a card to the top of your Life face-up, **G6** trash all your face-up Life cards. The method is the one of [the OP-06 wave](m6b-wave-op06.md): the official ruling first, a DSL type, validator rules, a runtime path, a planted test that fails with the code reverted. Each gap is its own commit. Then the seven cards the wave unblocks were scripted: ST13-002, -003, -004, -005, -008, -009, -016.

## The rulings, first

All from `.cache/qa-audit/qa_st-13.txt` (ledger `docs/research/qa-audit/qa_st-13.json`, now every row `tested`).

| Entry | Says | Settles |
| --- | --- | --- |
| Q2 (ST13-002) | The [End of Your Turn] trashes face-up Life cards placed by any effect | G6 reads the face state only |
| Q3 (ST13-003) | With this Leader the [Trigger]s of face-up Life cards cannot be activated | G1: no [Trigger] offer for such a damage card |
| Q4 (ST13-003, ST13-012) | Makino paid with a face-up Life card: it goes to the deck bottom, the cost is not paid, nothing happens | G1: a `lifeToHand` cost whose card did not reach the hand stops the effect |
| Q5 (ST13-003, OP06-116) | Reject deals the damage, then your face-up Life card goes to the deck bottom | G1: effects of either player, not only damage |
| Q6 (ST13-003) | One card from the hand and one from the trash may be added together | the move selector over `[hand, trash]` with `upTo: 2` |
| Q7, Q12 (ST13-004, -016) | Cards placed back keep their face states | G2 reuses `orderLife` |
| Q8 (ST13-004) | A face-up Life card placed on the deck top goes face-down | G2 |
| Q9 (ST13-009) | Any face-up Life card may be turned, whatever its position | G4 `from: 'any'` |

Group 3's rows (Q1, Q10, Q11, Q13), left `not-scripted` when their cards were scripted, were checked against their existing tests and set `tested` too, so `engine/test/qa-ledger.test.ts` passes again.

## The primitives

| Gap | Part | What |
| --- | --- | --- |
| G1 | DSL, validator | `Continuous` `{ faceUpLifeToDeckBottom: true }` (in `IMPLEMENTED.continuous`); `hidden.ts` reads nothing; `derive.ts` `layered` leaves it out (no layer stage) |
| G1 | Eval | `faceUpLifeToDeckBottom(s, p)`: a live (not negated) permanent of `p`'s field whose conditions hold says so; the `playsRested` pattern |
| G1 | Ops (`moveCard`) | A face-up Life card moving to its owner's hand goes to the bottom of their deck face-down instead (event extra `instead: 'hand'`), known to both players (it was public). The single choke point, so damage, costs and effects of either player are all covered (Q5) |
| G1 | Flow (`runDamage`) | Such a card is moved at once, with no `trigger` decision (Q3); `lifeRemoved` and `damageTaken` still fire |
| G1 | Run (`lifeToHandCost`) | A card that did not reach the hand: `EffectDeclined` `costNotPaid`, the effect stops (Q4), as `fieldCost` does |
| G2 | DSL, validator | `lookAtLife` `{ owner: 'you', n: 'all', place: 'anyOrder', toDeckTop?: 1 }`; refused on the one-card form |
| G2 | Run (`lookAtLife`) | After the look, the controller picks 1 of the cards (secret, one candidate needs no question); it goes face-down to the top of the deck, known to the controller; the rest are ordered as before |
| G3 | DSL, validator | Cost `trashLife: { n: 1, from: 'topOrBottom' }` |
| G3 | Run, eval | The end is asked with `lifeEnd` when there are two cards (public, blind); the card goes face up to the trash (not damage); `payable` needs 1 Life card; `costText` |
| G4 | DSL, validator | Cost `turnLifeFaceDown: { n: 1, from: 'any' }` (refused for `turnLifeFaceUp`) |
| G4 | Run, eval | The player picks among the face-up Life cards when there are two or more (each is public); `turnFaceDown` gives it a fresh key; `lifeFaceCost` needs one face-up card; `costText` |
| G5 | DSL, validator | `Take.faceUp?: true`, only with `to: 'lifeTop'` |
| G5 | Run (`lookAtTop`) | The taken card goes to the top of Life face-up and revealed |
| G6 | DSL, validator | Action `trashLife: { faceUp: 'all' }` (in `IMPLEMENTED.actions`) |
| G6 | Run | Every face-up Life card goes face up to the trash, face-down cards keep their order; not damage, no [Trigger]; `acted` when any moved |

## Planted tests

`engine/test/cards/st13-wave/` (26 tests on vanilla cards with planted abilities; G1's Q4 case uses the real ST13-012 Makino):

- `g1-face-up-life-to-deck.test.ts` (8): validation; Q3 damage (deck bottom face-down, no [Trigger] though the card has one planted); a face-down damage card to the hand (control); a negated Leader (control); Q4 Makino with a face-up card (not paid, no look); Makino with a face-down card (control); Q5 an opponent's effect; your own effect.
- `g2-life-to-deck-top.test.ts` (4): validation; Q7/Q8 with 3 Life cards; 1 Life card; 0 Life cards.
- `g3-trash-life-top-or-bottom.test.ts` (4): validation; the bottom trashed, no [Trigger], the K.O. follows; 1 Life card; not offered at 0 Life.
- `g4-turn-any-life-face-down.test.ts` (4): validation; Q9 the middle card; a choice between two; not offered without a face-up card.
- `g5-look-to-life-face-up.test.ts` (3): validation; a cost-5 Character to Life face-up, seen by the opponent, the rest at the bottom; none.
- `g6-trash-face-up-life.test.ts` (3): validation; Q2 face-up, face-down, face-up at the end of the turn; none face-up.

Reverted (`engine/src` and `cards/src` restored to the commit before each gap, the tests kept): G1 5 of 8 fail (the 3 controls pass), G2 4 of 4, G3 4 of 4, G4 4 of 4, G5 3 of 3, G6 3 of 3.

## The seven cards

Scripts in `cards/effects/ST-13/`, tests in `engine/test/cards/` (38 author tests). ST13-003's override (colors Black/Yellow, upstream Yellow) was read against its Limitless page on 2026-12-18 (Black/Yellow Leader, 5000 power, 4 Life, Supernovas/Straw Hat Crew, text as in the data) and is now `verified: true` with that source.

| Card | Script | Tests |
| --- | --- | --- |
| ST13-002 Portgas.D.Ace (Leader) | [DON!! x2] [Activate: Main] [OPT] look at 5, up to 1 Character with a cost of 5 to the top of Life face-up (G5), rest to the bottom; [End of Your Turn] trash all face-up Life cards (G6) | 6: the add; ineligible costs and none; [DON!! x2] and [OPT]; Q2; the card it added trashed at the end; nothing face-up |
| ST13-003 Monkey.D.Luffy (Leader) | permanent `faceUpLifeToDeckBottom` (G1); [DON!! x2] [Activate: Main] [OPT] cost trash 1 from hand: if 0 Life, up to 2 cost-5 Characters from hand or trash to the top of Life face-up | 8: Q3; a face-down damage card; Q4; Q5 with the real Reject; Q6; Life above 0; only cost 5, none allowed; [DON!! x2] and [OPT] |
| ST13-004 Edward.Newgate | [On Play] the deck top to the top of Life; then `lookAtLife` `toDeckTop: 1` (G2) | 5: the whole flow; Q8; Q7; 0 Life; an empty deck |
| ST13-005 Emporio.Ivankov | [Blocker]; [On Play] cost `trashLife` top or bottom (G3): reveal up to 1 cost-5 Character from hand, to the top of Life face-down | 4: the top, the reveal, face-down; the bottom and none; declined; 0 Life |
| ST13-008 Sabo | [On Play] cost `trashLife` top or bottom (G3): K.O. up to 1 opponent Character with a cost of 5 or less | 5: the bottom and the K.O.; the top, no [Trigger]; 1 Life; declined; 0 Life |
| ST13-009 Shanks | [On Play] cost `turnLifeFaceDown` any (G4): if the opponent has 7 or more cards in hand, trash up to 1 of their top Life cards | 5: Q9; a choice of two; "up to" declined; 6 cards in hand; no face-up card |
| ST13-016 Yamato | [Rush]; [On Play] `lookAtLife` `toDeckTop: 1` (G2) | 5: the flow; Q12; 1 Life; 0 Life; [Rush] |

## Readings taken

Logged in `docs/OPEN-QUESTIONS.md` § "Readings taken (every-card project)", one row each: R9 (ST13-003, negation), R10 (ST13-003, the 0-Life condition at resolution and the order of the two cards), the G1 card at the deck bottom known to both players, R11 (ST13-004 and ST13-016, mandatory), R12 (ST13-005 and ST13-008, the end chosen before the card is seen), R15 (ST13-009, a trash, "up to").

## Results

`ENGINE_VERSION` stays as it was and no golden is re-recorded: every new shape is read only by the new scripts. The one shared change, the redirect in `moveCard` and the skip in `runDamage`, applies only while a `faceUpLifeToDeckBottom` permanent is on the field, which no card had before this wave; the `lifeToHandCost` check can only stop when a card did not reach the hand, which only that redirect causes. Records holding the new cards carry a different scripts hash (`scriptsVersionOf`).

Gate in the worktree: `npm run typecheck`, `npm run lint`, `npm test` (42,764 passed, 31 expected failures, 20 skipped, 164 todo), `npm run build` (Play route 207.3 KB gzip against its 217 KB cap).
