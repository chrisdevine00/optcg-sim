# OP-01 independent tests, group 2: disagreements with the engine

Start: Sat Dec 19 17:34:59 EST 2026
End: Sat Dec 19 17:51:34 EST 2026

One entry per `it.fails` test.

None. All 20 cards (OP01-020 to OP01-044, less the cards outside the group) pass against the scripts.

Notes on test choices (not disagreements):
- Setup: the generated `cards/effects/OP-01/index.ts` and `registry.ts` on `cards/OP-01` list only group 1. The tests were run with `npm run cards:effects-index` applied locally; that regenerated output is not committed here (the lead regenerates it).
- OP01-038 Kanjuro [On K.O.]: the opponent's face-down pick from my hand is made at random by the engine (blind picks are random, DECISIONS 2026-11), so p2 gets no decision. The test accepts either (a question to p2, or no question) and asserts that exactly 1 card of the hand is trashed.
- OP01-040 Kin'emon, OP01-044 Shachi: an "up to 1" pick over cards in hand is asked even when nothing qualifies (hidden-zone gate, so the question does not reveal the hand). The tests close the empty question with `closeEmptyPick` and then check that nothing was played.
- OP01-020 Hyogoro: "You may rest this Character" is the activation itself (no separate yes/no), so there is no decline test.
- OP01-024 Luffy [Activate: Main]: the engine asks how many DON!! (2/1/0) as named options, not a DON!! pick.
- OP01-040 Kin'emon [Once Per Turn] on [When Attacking] is not tested: nothing in OP-01 can set a cost-6 Character active, so the Character cannot attack twice in a turn.
- OP01-035 Okiku [Once Per Turn] is tested with OP01-040 Kin'emon (his [When Attacking] sets Okiku active again), a cross-card dependency.
- OP01-024 Luffy, Q&A on effect K.O.: uses OP01-027 Round Table and OP05-011 Kuma (Strike, [On Play] K.O. 2000 power or less).

## Resolved (fix round)

Causes found by the M6b OP-01 review (R5), `docs/reviews/m6b-OP-01.md`:

- The note about `cards/effects/OP-01/index.ts` and `registry.ts` listing only group 1 was true of the group's own branch and is stale: at the head of `cards/OP-01`, `npm run cards:effects-index` changes nothing.
