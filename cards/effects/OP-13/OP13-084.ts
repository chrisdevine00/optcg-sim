import type { CardScript } from '../../src/dsl.ts';

/** OP13-084 St. Shepherd Ju Peter. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP13_084: CardScript = {
  cardId: 'OP13-084',
  textHash: '186d1492bac2de',
  verified: {
    source:
      'cards/overrides/OP13-084.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'protected',
      label:
        "With 7 or more cards in your trash, this Character cannot be removed from the field by your opponent's effects",
      kind: 'permanent',
      conditions: [{ cmp: [{ trash: 'you' }, '>=', 7] }],
      apply: [
        {
          restrict: {
            target: { from: 'self', owner: 'you' },
            what: 'cannotBeRemovedByOpponentEffects',
          },
        },
      ],
    },
    {
      id: 'seven-thousand',
      label:
        '[Your Turn] With 10 or more cards in your trash, set the base power of all of your {Five Elders} Characters to 7000',
      kind: 'permanent',
      conditions: [{ yourTurn: true }, { cmp: [{ trash: 'you' }, '>=', 10] }],
      apply: [
        {
          setBasePower: {
            target: {
              from: 'characters',
              owner: 'you',
              filter: { type: 'Five Elders' },
            },
            value: 7000,
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP13 Q30: a Five Elders with another base power (OP13-082, 12000) is set to 7000; QA-OP14-EB04 Q5: a Marcus Mars so set counts as 7000 base',
    'reading: both are read continuously; the base-power set covers every {Five Elders} Character of yours, this one included, by current type',
  ],
};
