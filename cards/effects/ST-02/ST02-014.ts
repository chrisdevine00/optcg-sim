import type { CardScript } from '../../src/dsl.ts';

/** ST02-014 X.Drake. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST02_014: CardScript = {
  cardId: 'ST02-014',
  textHash: '168cbf0789adb4',
  verified: {
    source: 'cards/overrides/ST02-014.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'aura',
      label:
        '[DON!! x1][Your Turn] If this Character is rested, your {Supernovas} or {Navy} Leaders and Characters gain +1000 power',
      kind: 'permanent',
      conditions: [
        {
          donGiven: 1,
        },
        {
          yourTurn: true,
        },
        {
          self: {
            state: 'rested',
          },
        },
      ],
      apply: [
        {
          power: {
            target: {
              from: ['leader', 'characters'],
              owner: 'you',
              filter: {
                any: [
                  {
                    type: 'Supernovas',
                  },
                  {
                    type: 'Navy',
                  },
                ],
              },
            },
            amount: 1000,
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-ST02 Q33: a Character with both types gains +1000 once, not +2000',
    'reading: X.Drake himself (Supernovas and Navy) is boosted while rested',
  ],
};
