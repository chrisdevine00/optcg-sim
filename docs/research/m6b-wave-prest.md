# P-rest engine wave: what was built

Deliverable of the P-rest engine wave (runbook `docs/runbooks/new-set.md` step c) for the one gap of the P-rest audit ([m6b-audit/P-rest.md](m6b-audit/P-rest.md) section 3, `P-rest-G1`). Method as in [the OP-01 wave](m6b-wave-op01.md) and [the ST-01 to ST-09 wave](m6b-wave-st0109.md): the official ruling first, then the DSL shape, validator rules, a runtime path, a planted test on vanilla cards, then the card. The other promos of the batch are scripted on their own branches; this wave touches only P-097, the DSL and the engine.

## The ruling, first

`qa_promotion-cards.txt` has no entry for P-097 (its Shanks rows are P-104's). The reading is the audit's (R6 alternative rejected): "Your opponent cannot activate [Blocker] during this turn" restricts the player, as "you cannot attack a Leader during this turn" does (QA-OP06 Q12, OP06-026), so a [Blocker] the opponent plays later in the turn cannot block either. The card text names the player, not "your opponent's Characters" (compare OP11-013, ST21-016, OP16-063, which name Characters and stay card restrictions).

## The primitive

| Part | What |
| --- | --- |
| DSL (`cards/src/dsl.ts`) | `cannotActivateBlocker` documented as a player restriction too (`restrict` with `target: 'opponent'`); no new name |
| Validator (`dsl-validate.ts`) | A player-target `restrict` accepts `cannotActivateBlocker`, gated by `IMPLEMENTED.restrictions` `playerCannotActivateBlocker`; a permanent still cannot restrict a player |
| State (`engine/src/state.ts`) | Modifier kind `playerCannotBlock` on the player's Leader (as `cannotPlay`, `playerCannotAttackTarget`) |
| Runtime (`engine/src/effects/run.ts`) | The player branch of `restrict` adds it with the step's duration |
| Legality (`engine/src/actions.ts`, `eval.ts`) | The `block` check refuses any blocker of that player while the modifier is in force (`blockBarredForPlayer`), after the card's own `cannotBlock`. The Block Step's candidates come from the same check (`legalActions`), so the decision offers only "do not block". A Character played later is covered: nothing is fixed at resolution |
| App (`app/src/play/game/text.ts`) | Log words: "your cards cannot activate [Blocker]" (`app/test/m4b-fix.test.ts` lists the kind) |

## Planted tests

`engine/test/cards/prest-wave/g1-player-cannot-block.test.ts` (5 tests on vanilla cards with a planted [Activate: Main] and a planted [Trigger] "play this card" on a [Blocker]): validation (a permanent on a player refused); a control before it resolves; after it neither the first attack nor a later one may be blocked, and the block action is refused; a [Blocker] played by a [Trigger] during the turn cannot block; it ends with the turn. With the `blockBarredForPlayer` check removed the two middle tests fail (seen); the snapshot reading R6 would pass the first of them and fail the [Trigger] one.

## The card

P-097 Shanks was read by hand against the official promotion card list (series 569901, the local copy in `.cache/track-b/official/569901.json`) on 2026-12-21: name, cost 10, 12000 power, no counter, Red, <Slash>, The Four Emperors/Red-Haired Pirates, block 3 and text match `cards/data`; `cards/overrides/P-097.json` is `verified: true`.

| Card | Script | Tests |
| --- | --- | --- |
| P-097 Shanks | `auto` on `['onPlay', 'whenAttacking']`: `restrict { target: 'opponent', what: 'cannotActivateBlocker', duration: 'thisTurn' }` | 5 (`engine/test/cards/P-097.test.ts`, ST02-004 Bege as the real [Blocker]): [When Attacking] no block, nor on a later attack that turn; [On Play] from hand; control, Bege blocks another attacker before Shanks attacks; a [Blocker] played by a [Trigger] cannot block; next turn blocks are back |

## Other cards with the text

Every card whose text says "cannot activate [Blocker]" was read against its script. The ones on Characters ("your opponent's Characters ... cannot", OP11-013, ST21-016, OP16-063, OP12-051, EB05-048) are card restrictions and stay so. The attacker-side ones (OP05-016, OP06-055, OP08-111, OP13-057, ST21-003, ST01-016, OP07-057, OP12-016, OP12-077) use `cannotActivateBlockerAgainstIt` on the attacker, which bars every blocker of that attack, those played later included: correct.

One approximation remains, not changed: **ST01-012 Monkey.D.Luffy** "[DON!! x2] [When Attacking] Your opponent cannot activate [Blocker] during this battle" is scripted as `cannotActivateBlocker` on the opponent's Characters with the [Blocker] keyword when it resolves, `duration: 'battle'`. A Character played, or given [Blocker], between [When Attacking] and the Block Step of that battle could still block. Both forms that would be exact (`cannotActivateBlockerAgainstIt` on self, or this wave's player form with `duration: 'battle'`) are available; the case is rare and the card belongs to the reviewed ST-01-09 set, so it is listed here for the set's owner rather than changed.

## Results

`ENGINE_VERSION` stays 0.5.23 and the goldens are not re-recorded: the new check reads a modifier only the player form makes, which the validator refused before and only P-097 uses. A record holding P-097 carries a different per-game scripts hash (`scriptsVersionOf`). Play route 210.8 KB gz (cap 217).
