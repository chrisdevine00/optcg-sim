# Held cards scripting, group B: the four Leaders

Every-card project, Task 16 (`docs/research/m6b-audit/held.md` section 8, step 3). Cards (4): OP09-081 Marshall.D.Teach, OP13-003 Gol.D.Roger, OP12-020 Roronoa Zoro, OP15-022 Brook, all Leaders, scripted on the held engine wave (`docs/research/m6b-wave-held.md`) on branch `wave/held`. Overrides were already `verified: true` (held audit section 5); no data change here. Each script carries the `textHash` of the card text in `cards/data`, and `npm run cards:effects-index` regenerated the set indexes and registry.

- **OP09-081 Marshall.D.Teach** "Your [On Play] effects are negated. [Activate: Main] You may trash 1 card from your hand: Your opponent's [On Play] effects are negated until the end of your opponent's next turn." A permanent `restrict { target: 'you', what: 'onPlayNegated' }` (held-G4; a negated Teach stops it) and an [Activate: Main] whose cost is a hand trash of exactly 1, then a timed `restrict` on `opponent` `untilEndOfOpponentsNextTurn`. No [Once Per Turn] is printed.
- **OP13-003 Gol.D.Roger** "If you have any DON!! cards on your field, 1 DON!! card placed during your DON!! Phase is given to your Leader. If you have 9 or less DON!! cards on your field, give this Leader −2000 power." `rules: [{ donPhaseToLeader: 1 }]` (held-G2) and a permanent −2000 on itself while `donOnField you <= 9` (cost area and given DON!!).
- **OP12-020 Roronoa Zoro** "[DON!! x3] [Activate: Main] [Once Per Turn] If this Leader battles your opponent's Character during this turn, set this Leader as active. Then, this Leader cannot attack your opponent's Characters with a base cost of 7 or less during this turn." Ability condition `donGiven: 3` (read on activation, Q24), `if battledThisTurn` (held-G1) `setActive self`, then, inside the same `if`, a `restrict cannotAttackTarget [Character, baseCost <= 7]` `thisTurn` on itself (G47; R11 as replaced by the lead: a "Then" after a failed "If" does not resolve).
- **OP15-022 Brook** "Under the rules of this game, you do not lose when your deck has 0 cards. You lose at the end of the turn in which your deck becomes 0 cards. [Activate: Main] [Once Per Turn] Trash 4 cards from the top of your deck. Then, if your deck has 0 cards, set up to 1 of your Characters as active." `rules: [{ deckOutAtEndOfTurn: true }]` (held-G3); `mill you 4` (clamps to the deck), then `if deck you = 0` set up to 1 own Character active.

Tests: `engine/test/cards/OP09-081.test.ts` (7), `OP13-003.test.ts` (5), `OP12-020.test.ts` (5), `OP15-022.test.ts` (6), all on the real scripts; the planted tests of the primitives are in `engine/test/cards/held-wave/`.

## Stand-ins

Every test file naming one of the four Leaders, and every test file importing a helper or kit that names one (`helpers-lfa`, `helpers-op13g3`, `helpers-op18-g3`, `helpers-prbst`, `helpers-w7c2`, `kit-b`, `kit-op09c`, `kit-op09d`, `kit-op12a`, `kit-op13c`, `kit-op15a`, `kit-prb02sta`, `kit-w7b`), was run with the scripts in place: 341 files, 4 failed. Changed (what each test checks is unchanged):

| File | Test | Change |
| --- | --- | --- |
| `engine/test/cards/OP13-064.test.ts` | [On Play] DON!! −3: Leader +2000 (two tests) | `withAbilities(state, 'OP13-003', [])`: Roger's own −2000 (the DON!! −3 cost leaves 7 DON!! on the field, "9 or less") changed the Leader's power the test reads |
| `engine/test/cards/OP13-075.test.ts` | [Counter]: your Leader gains +3000 | the same strip, after the attack is declared |
| `engine/test/independent/cards/op17/OP17-034.test.ts` | opposing Leader above the threshold (7000) | the same strip: the test needs a 7000 opposing Leader |
| `engine/test/independent/cards/op18/OP18-080.test.ts` | with OP09-081 Teach, trashing for its [Activate: Main] cost draws 1 | was an `it.fails` because Teach had no script; it now passes, so it is a plain `it` (and `DISAGREEMENTS-d.md` notes it) |

Also: the `qa_prb01.test.ts` Q6 comment no longer says Teach is unscripted (the test is unchanged). The kits with Teach as Leader (`kit-op09d`, `kit-prb02sta`, `helpers-prbst`, `helpers-lfa`) and the tests that plant a stand-in [Activate: Main] on OP09-081 (`OP18-080.test.ts`, `helpers-op18-g3.ts`) pass unchanged: the planted abilities replace the script, and the kits' tests read no [On Play] of Teach's player. RL-26 (Brook) passes unchanged.

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| QA-OP09 Q19 | OP09-081 | engine/test/cards/OP09-081.test.ts | QA-OP09 Q19: a [Trigger] "activate this card's [On Play]" does nothing; the card is trashed |
| QA-OP09 Q20 | OP09-081 | engine/test/cards/OP09-081.test.ts | QA-OP09 Q20: its own [On Play] effects are negated (Lilith looks at nothing) |
| QA-OP09 Q21 | OP09-081 | engine/test/cards/OP09-081.test.ts | QA-OP09 Q21: after the [Activate: Main], the opponent's next-turn [On Play] is negated; then it is back |
| QA-OP09 Q22 | OP09-081 | engine/test/cards/OP09-081.test.ts | QA-OP09 Q22: [When Attacking] effects still activate |
| QA-OP09 Q23 | OP09-081 | engine/test/cards/OP09-081.test.ts | QA-OP09 Q23, QA-PRB01 Q6: a negated [On Play] Character still has one for PRB01-001 Sanji's filter |
| QA-PRB01 Q6 | OP09-081 | engine/test/cards/OP09-081.test.ts; engine/test/qa/qa_prb01.test.ts | the same; Q6 |
| QA-OP09 Q24 | OP09-081 | engine/test/cards/OP09-081.test.ts | QA-OP09 Q24: a Character with only a negated [On Play] is not "with no base effect" |
| QA-OP13 Q4 | OP13-003 | engine/test/cards/OP13-003.test.ts | QA-OP13 Q4: no DON!! on the field at the start of its first turn: the DON!! placed stay in the cost area |
| QA-OP12 Q22 | OP12-020 | engine/test/cards/OP12-020.test.ts | QA-OP12 Q22: attacks the Leader, a [Blocker] Character blocks: set active after the battle, then barred from cost 7 or less |
| QA-OP12 Q23 | OP12-020 | engine/test/cards/OP12-020.test.ts | QA-OP12 Q23: a [Blocker] Leader blocks an attack on a Character: stays rested, and no "cannot attack" (the "Then" follows the failed "If") |
| QA-OP12 Q24 | OP12-020 | engine/test/cards/OP12-020.test.ts | QA-OP12 Q24: 2 DON!! when attacking, a third given after the battle: it can be used |
| QA-OP12 Q25 | OP12-020 | engine/test/cards/OP12-020.test.ts | QA-OP12 Q25: the Character is removed before the Damage Step: no battle, it stays rested |
| QA-OP15 Brook row 1 (RL-26) | OP15-022 | engine/test/cards/OP15-022.test.ts; engine/test/cards/held-wave/g3-deck-out-at-end-of-turn.test.ts | RL-26, QA-OP15 Brook row 1: it loses at the end of the turn its deck became 0; QA-OP15 Brook: a card put back in the deck does not save it |
| QA-OP15 Brook row 2 | OP15-022 | engine/test/cards/OP15-022.test.ts | QA-OP15 Brook row 2: with 3 cards, all are trashed and a Character is set active; the game goes on |
| QA-OP10 OP10-098 | OP15-022 | engine/test/cards/OP15-022.test.ts | QA-OP10 OP10-098: negated when the deck reaches 0, it loses at once |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text | Reading taken | Alternative | Test |
| --- | --- | --- | --- | --- | --- |
| OP-13 | OP13-003 Gol.D.Roger | "1 DON!! card placed during your DON!! Phase is given to your Leader" | R8: mandatory; "any DON!! cards on your field" counts given DON!! too, read before the DON!! are placed (QA-OP13 Q4); the give fires "when DON!! is given" watchers as any give does; a negated Leader gives nothing | the rule's give does not fire watchers | engine/test/cards/held-wave/g2-don-phase-to-leader.test.ts (R8 watcher); engine/test/cards/OP13-003.test.ts (negated) |
| OP-15 | OP15-022 Brook | "You lose at the end of the turn in which your deck becomes 0 cards" | R9: at the end of that turn (the opponent's turn included), after the End Phase effects, whatever the deck holds then; a Leader negated after the deck reached 0 does not bring the loss forward (QA-OP10 OP10-098 covers only a Leader negated when it happens) | the loss comes at once when the Leader is negated later that turn | engine/test/cards/held-wave/g3-deck-out-at-end-of-turn.test.ts (R9); engine/test/cards/OP15-022.test.ts (opponent's turn) |
| OP-09 | OP09-081 Marshall.D.Teach | "Your [On Play] effects are negated" | R10: every [On Play] of a card the player plays (Characters, Stages), and "activate this card's [On Play]" (QA-OP09 Q19); the opponent's form lasts until the end of the opponent's next turn, so it also covers the rest of Teach's own turn | only Characters | engine/test/cards/held-wave/g4-on-play-negated.test.ts; engine/test/cards/OP09-081.test.ts |
| OP-12 | OP12-020 Roronoa Zoro | "If this Leader battles ... set this Leader as active. Then, this Leader cannot attack your opponent's Characters with a base cost of 7 or less" | R11 (replaced by the lead, 2026-12-21): the "Then" follows the failed "If" and does not resolve (M4b-5): with no battle, activating does nothing (no set active, no restriction) and [Once Per Turn] is used; a battle counts from the Damage Step (QA-OP12 Q25), a lost battle included | the restriction applies whether or not the condition was met ("Then" a separate sentence); or, from QA-OP12 Q25's "can I still activate? No", the effect is not offered at all without a battle | engine/test/cards/OP12-020.test.ts (Q23 test; the lost-battle test) |

Engine bugs suspected: none. Owner note (from the audit): QA-OP12 Q25 reads "battles" from the Damage Step, while ST05-010 Zephyr's `battling` fires at the block answer (ST-01 to ST-09 wave reading R4); the two readings should be walked through together in Task 17.
