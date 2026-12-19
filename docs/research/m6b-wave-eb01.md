# EB-01 engine wave: what was built

Deliverable of the EB-01 engine wave (runbook `docs/runbooks/new-set.md` step c) for the four gaps of the EB-01 audit ([m6b-audit/EB-01.md](m6b-audit/EB-01.md) section 3), all size S: **EB-01-G1** a "when a Character is K.O.'d" watcher that sees either player's Characters and its own K.O., **G2** a filter "a different color than" a bound card, **G3** "look at all of your opponent's Life cards and place them back in any order", **G4** "change the attack target" from a [Counter]. The method is the one of [the OP-06 wave](m6b-wave-op06.md): the official ruling first, then a DSL type, validator rules, a runtime path, a planted test on vanilla test cards that fails with the implementation reverted. After that, the four cards the wave unblocks were scripted (step d): EB01-020, EB01-038, EB01-047, EB01-052. With them every EB-01 card is scripted.

## The rulings, first

| Entry | Says | Settles |
| --- | --- | --- |
| `qa_eb01.txt` Q18 (EB01-047) | Laboon K.O.'d alone activates its own "When a Character is K.O.'d" | G1: the K.O.'d card watches its own K.O. |
| `qa_eb01.txt` Q6 (EB01-020) | With no Characters, the [Main] cannot play a Character from hand | G2's card: the play waits on a returned Character (`ifDid`) |
| `qa_eb01.txt` Q20 (EB01-052) | Looking at the opponent's Life and placing it back keeps each card's face | G3: `orderLife` keeps the face state |
| `qa_eb01.txt` Q21 (EB01-052) | Turning all of your Life face-down does not change the order | The second mode (G41, already built) |
| `qa_eb01.txt` Q13 (EB01-038) | The attack may be moved to an active Character | G4: any state, as D3 already did |
| `qa_eb01.txt` Q14 (EB01-038) | A [Blocker] made the new target cannot block | G4: the Block Step is over in the Counter Step |

## The primitives

| Gap | Part | What |
| --- | --- | --- |
| G1 | DSL (`cards/src/dsl.ts`) | `koed` `owner?: P \| 'any'` |
| G1 | Validator (`cards/src/dsl-validate.ts`) | The `koed` case accepts `'any'` |
| G1 | Flow (`engine/src/flow.ts` `runKo`) | The `koed` fire over the field matches `owner: 'any'` for either player; the K.O.'d card's new trash instance is added to its owner's cards for that fire, and only an `owner: 'any'` watcher matches it, unless the card was negated on the field (as `onKO`). It resolves from the trash. A Laboon K.O.'d together with another Character: the activation it got on the field when its mate left first cannot resolve (it left, G29), the one from the trash does |
| G2 | DSL | `Filter` `{ sharesColorWith: Name }` |
| G2 | Validator | The name must be bound (as `sameNameAs`) |
| G2 | Eval (`engine/src/effects/eval.ts` `matches`) | True when the card has a printed color of the bound card. A bound card that moved this step is followed through `s.renames` (a Character returned to hand is a new instance); a card that is gone matches nothing. "A different color" is `{ not: { sharesColorWith } }` |
| G3 | DSL, validator | `lookAtLife` `n: 'all'` takes `owner: 'you' \| 'opponent'` |
| G3 | Runtime (`run.ts` `lookAtLife`) | The Life owner's list is read, ordered with `orderLife(owner, ...)` (faces kept) and named in `CardsLooked`; the controller looks, orders and remembers; the prompt says "your opponent's Life cards". The owner forgets any face-down card of that Life they knew (they did not see where it went) |
| G4 | Validator | `redirectAttack` is accepted in an `activate` on `counter` as well as an auto on `onOpponentAttack`. The runtime (D3) already reads `d.s.battle`, takes any state, and stops when a blocker was declared (R7) |
| G4 | DSL | The `redirectAttack` comment names the [Counter] form |

## Planted tests

`engine/test/cards/eb01-wave/` (20 tests on vanilla cards with planted abilities):

- `g1-koed-any.test.ts` (7): validation; its own K.O. by an effect fires it (Q18); an opponent's Character K.O.'d in battle; two Characters K.O.'d by one effect fire it once ([Once Per Turn]); K.O.'d with another Character, it resolves once; a negated watcher K.O.'d does not fire; control: a watcher of your own Characters does not see its own K.O.
- `g2-shares-color.test.ts` (5): validation (an unbound name refused); a red Character returned leaves green and purple playable, not red; a red/green Character (planted colors: no English Character is multicolor) bars both; with two Characters the chosen one sets the color; control: with none nothing is played (Q6).
- `g3-look-opponent-life.test.ts` (4): validation; the controller sees the three cards and orders them, the face-up card stays face-up (Q20), your own Life untouched; the controller remembers the order and the opponent learns nothing; with no opponent Life nothing is asked.
- `g4-counter-redirect.test.ts` (4): validation (an [Activate: Main] still refused); the attack moves to an active Character (Q13); the new target cannot block (Q14); with a blocker declared the target stays (R7).

Reverted (`engine/src` and `cards/src` restored to the commit before each gap, the tests kept): G1 5 of 7 fail (the two controls pass); G2 4 of 5 (the Q6 control passes); G3 4 of 4 (the control only on validation); G4 4 of 4 (every test validates the planted ability first: the gap is the validator).

`engine/test/cards/m6b-w7/g64-look-at-life.test.ts` asserted that `{ owner: 'opponent', n: 'all' }` was refused; it now expects it to validate.

## The four cards

All four had `verified: true` overrides matching the data; no override was needed. Scripts in `cards/effects/EB-01/`, tests in `engine/test/cards/`.

| Card | Script | Tests |
| --- | --- | --- |
| EB01-020 Chambres | [Main] if Leader {Supernovas}: move exactly 1 own Character to hand (bind R, label); `ifDid`: play up to 1 from hand (Character, cost <= 2, `not sharesColorWith R`); [Trigger] activate this card's [Main] | 6: the play among the other colors; the chosen return sets the color; "up to 1"; Q6; another Leader; [Trigger] |
| EB01-038 Oh Come My Way | [Counter] optional DON!! −1: if Leader type includes Baroque Works, `redirectAttack` to exactly 1 own Character; [Trigger] DON!! −1: draw 2 | 6: Q13; Q14; another Leader (DON!! returned, target kept); the DON!! −1 declined; R7; [Trigger] |
| EB01-047 Laboon | [Once Per Turn] `koed` owner any (Character): draw 1, trash 1 from hand | 7: Q18; an opponent's Character in battle; your other Character, the trash your choice; [Once Per Turn]; used then K.O.'d the same turn (a new card, activates again); the next turn; negated |
| EB01-052 Viola | [Blocker]; [On Play] choose one: `lookAtLife` opponent all, any order / `turnLifeFaceDown` all | 7: [Blocker]; mode 1 order; Q20; the opponent learns nothing; mode 2; Q21; R14 (mode 1 with no opponent Life) |

The Q&A ledger `docs/research/qa-audit/qa_eb01.json` rows Q6, Q13, Q14, Q18, Q20 and Q21 are now `tested`.

## Readings taken

Logged in `docs/OPEN-QUESTIONS.md` § "Readings taken (every-card project)": EB01-020 (audit R5, shares no color), EB01-038 (R7, a declared block keeps the target), EB01-047 (R8, either player's Character; several at once give one use; a Laboon that used it on the field and is then K.O.'d the same turn is a new card and may use it again), EB01-052 (R14, either mode may be chosen when it changes nothing; the owner forgets positions they knew).

## Other changes on this branch

- `cards/overrides/EB01-036.json`: Prettier formatting only (from the scripting groups), so `npm run lint` passes.
- `docs/research/qa-audit/qa_eb01.json`: the 19 rows for cards the scripting groups added were still `not-scripted`, which `engine/test/qa-ledger.test.ts` refuses once the card is scripted; each now names the author test that covers it. All 25 rows are `tested` (row 8 since review EB-01 R1).

## Results

`ENGINE_VERSION` stays as it was and the goldens are not re-recorded: no recorded game changes. The `koed` change matches only `owner: 'any'`, which no script used before EB01-047; the trash instance is added to a fire whose matcher refuses it for every other form. The new filter and the opponent form of `lookAtLife` are used only by the new scripts; your own look runs the same code with `owner = you`. G4 is validator-only.

Gate in the worktree: `npm run typecheck`, `npm run lint`, `npm test` (43,083 passed, 31 expected failures, 1 failure: the Q&A ledger above, then fixed and rerun with the EB-01 tests, the wave tests and the ledger: 434 passed), `npm run build`. Play route 207.0 KB gzip, cap 217 KB.
