# OP-01 engine wave: what was built

Deliverable of the OP-01 engine wave (runbook `docs/runbooks/new-set.md` step c) for the three gaps of the OP-01 audit ([m6b-audit/OP-01.md](m6b-audit/OP-01.md) section 3). Method as in [the OP-02 wave](m6b-wave-op02.md): the official ruling first, then the DSL shape, validator rules, a runtime path, a planted test on vanilla cards, then the card. The other OP-01 cards are scripted on their own branches; this wave touches only these three cards, the DSL and the engine.

## The rulings, first

| Entry | Says | Settles |
| --- | --- | --- |
| `qa_op01.txt` Q49 (OP01-063) | "You may rest this Character" can be used the turn Arlong is played | a `restSelf` cost (no engine change) |
| Q50 (OP01-063), Q85 (OP01-105) | The cards are chosen from the opponent's hand face-down | G2: the seeded random `blind` pick (OP17-075) |
| Q51, Q86 | The opponent may reorder their hand first | G2: the same information as a random pick |
| Q52 (OP01-063) | With an empty opponent hand it can be activated; nothing happens | G2: an empty pick reveals nothing; the cost is still paid |
| Q87 (OP01-105) | The 2 cards are chosen together and revealed together | G2: one pick, then the reveals one after the other, nothing between |

Readings with no ruling (audit R19, R20, and G2's card id order) are logged in `docs/OPEN-QUESTIONS.md` § "Readings taken".

## The primitives

No new DSL key: three existing shapes are widened (DECISIONS 2026-12-19, OP-01 engine wave).

| Gap | Part | What |
| --- | --- | --- |
| G1 | DSL, validator | `deck` may be the source of a `move` to `{ zone: 'hand' }`: owner `you`, no chooser or `blind`, `pick: { upTo: n }`, `reveal: true` required (`moveShape`); `reveal` on a `deck` selector is allowed only there |
| G1 | Runtime (`run.ts` `select`, `move`) | The pick is the OP-18 wave G7 deck search (the matches shown to the controller alone, asked even with no match). The card taken is shown to both (`CardRevealed`, `from: 'deck'`, reason `search`) and moves to hand with `revealed`, as `lookAtTop`'s revealed take. The script's `shuffleDeck` is a separate step, so it runs when nothing is taken |
| G2 | DSL, validator | `reveal` on `{ from: 'hand', owner: 'opponent' }` with `blind: true` and `pick: { exactly: n }` |
| G2 | Runtime (`select`) | The blind pick (seeded, as the "trash from your opponent's hand" cards), then one `CardRevealed` per card (`owner` the holder, `from: 'hand'`, reason `effect`) in card id order, then `markKnown` for the controller (as `revealHand`). `bind` stores the cards for `{ ref, matches }` |
| G3 | DSL, validator | `lifeTop` may move to `{ zone: 'deck', position: 'bottom' }` (owner `any` stays trash-only) |
| G3 | Runtime (`move`'s `lifeTop` branch) | "Up to" asks (`optional`); the top Life card goes to its owner's deck bottom face-down, not revealed, with no [Trigger]; `moveCard` fires `lifeRemoved` |

## Planted tests

`engine/test/cards/op01-wave/` (13 tests on vanilla cards with planted abilities):

- `g1-deck-to-hand.test.ts` (4): validation (a deck search not revealed, not yours, `exactly`, to the trash, a bare deck `select` with `reveal` are refused); the matches alone are offered, the card goes to hand, the opponent's projected events name it and no other deck card, the deck is shuffled; no match: still asked, nothing taken, shuffled; declined: nothing revealed, shuffled.
- `g2-reveal-from-opponent-hand.test.ts` (5): validation (not blind, `upTo`, owner `any`, the trash); 2 of 3 revealed to both at once in card id order, the hand unchanged, the controller's view and search skeleton know exactly those two (one hidden position), the owner learns nothing; fewer cards than n and none; the `bind` read by an `if`; the pick is seeded.
- `g3-life-to-deck-bottom.test.ts` (4): validation (the deck top, a hand with a position, owner `any`); the top Life card (an Event with a [Trigger]) goes face-down to the deck bottom, no [Trigger] or reveal, neither player's projected move names it, a `lifeRemoved` watcher fires once; declined; no Life: nothing asked.

The move and reveal tests fail with the runtime changes reverted (the move is refused or unsupported, the reveal is not known to the controller), the validation tests with the validator's.

## Hidden information

The leak properties of `engine/test/property/leaks.test.ts` (indistinguishability of views, search skeletons and observed `autoSkip` under permutations of hidden cards; the same action projecting the same events up to the first reveal; handle linkage and no raw ids) were run once with 16 of every Standard deck's cards replaced by 4 each of OP01-063, -098, -105 and OP01-116 SMILE (a scratch wrapper mocking `standardDecksFor`, not committed), `ENGINE_GAMES=900`: all 6 properties pass, over 337 cards searched into a hand (G1), 266 cards revealed from an opponent's hand (G2) and 4 Life cards moved to a deck bottom (G3). The random-game property (`games.ts`: invariants, replay hash, listed and unlisted actions) ran 150 games on Blue/Purple decks holding the three cards (scratch, not committed): all pass.

## The cards

Scripts in `cards/effects/OP-01/`, tests in `engine/test/cards/`. The three cards were read by hand against the official card list (series 569101, Errata Card text for OP01-063 and OP01-098) and Limitless on 2026-12-19: name, stats, attribute, types and text match `cards/data`; the overrides `cards/overrides/OP01-063.json`, `-098.json`, `-105.json` are `verified: true`.

| Card | Script | Tests |
| --- | --- | --- |
| OP01-063 Arlong (G2, G3) | [DON!! x1] [Activate: Main] cost `restSelf`: select exactly 1 from the opponent's hand, `blind`, `reveal`, bind; `if` it is an Event: up to 1 `lifeTop` of the opponent to their deck bottom | 6: the full effect (no [Trigger], the hand card shown to both); a non-Event, and "up to" declined; Q49 with no DON!! and rested as controls; Q50/Q51; Q52; an Event with no Life |
| OP01-098 Kurozumi Orochi (G1) | [On Play] move up to 1 [Artificial Devil Fruit SMILE] from the deck, revealed, to hand; `shuffleDeck` | 5: only SMILE offered, taken, shuffled; shown to the opponent and nothing else; none in the deck (R20); "up to" declined; a SMILE in hand or trash is not offered |
| OP01-105 Bao Huang (G2) | [On Play] select exactly 2 from the opponent's hand, `blind`, `reveal` | 5: 2 shown to both, the hand unchanged, known to the controller; Q85/Q86; Q87; 1 card; none |

The Q&A ledger rows QA-OP01 Q49 to Q52 and Q85 to Q87 are now `tested`.

## Results

`ENGINE_VERSION` stays 0.5.23 and the goldens are not re-recorded: no recorded game changes. Each runtime path is reachable only through a shape the validator refused before (a `deck` source of a `move`, `reveal` on the opponent's hand, a `lifeTop` move to a deck), and only the three new scripts use them. A record holding one of the three cards carries a different per-game scripts hash (`scriptsVersionOf`).
