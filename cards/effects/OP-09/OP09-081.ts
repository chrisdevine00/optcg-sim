import type { CardScript } from '../../src/dsl.ts';

/** OP09-081 Marshall.D.Teach (Leader). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP09_081: CardScript = {
  cardId: 'OP09-081',
  textHash: '142f4391857f2d',
  verified: {
    source:
      'cards/overrides/OP09-081.json (official card list, series 569109, read 2026-12-21; held audit section 5)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'own-on-play-negated',
      label: 'Your [On Play] effects are negated',
      kind: 'permanent',
      apply: [{ restrict: { target: 'you', what: 'onPlayNegated' } }],
    },
    {
      id: 'negate-opponent',
      label:
        "You may trash 1 card from your hand: your opponent's [On Play] effects are negated until the end of your opponent's next turn",
      kind: 'activate',
      when: 'activateMain',
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [
        {
          do: {
            restrict: {
              target: 'opponent',
              what: 'onPlayNegated',
              duration: 'untilEndOfOpponentsNextTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP09 Q19: a [Trigger] "activate this card\'s [On Play] effect" does nothing while [On Play] effects are negated (held wave G4)',
    "QA-OP09 Q20, Q21: every [On Play] of the player is negated; the opponent's Characters played in their next turn get no [On Play]",
    'QA-OP09 Q22: [When Attacking] effects still activate',
    'QA-OP09 Q23, Q24, QA-PRB01 Q6: a Character with an [On Play] still has one for filters (printed timings, G49)',
    "reading (held audit R10): every card the player plays (Characters, Stages); the opponent's form covers the rest of this turn too",
  ],
};
