import type { CardScript } from '../../src/dsl.ts';

/** OP07-009 Dogura & Magura. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_009: CardScript = {
  cardId: 'OP07-009',
  textHash: '1ae46bf7a42c89',
  verified: {
    source: 'cards/overrides/OP07-009.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Up to 1 of your red Characters with a cost of 1 gains [Double Attack] during this turn',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            grant: {
              target: {
                from: 'characters',
                owner: 'you',
                filter: {
                  all: [
                    {
                      color: 'Red',
                    },
                    {
                      cost: {
                        eq: 1,
                      },
                    },
                  ],
                },
                pick: {
                  upTo: 1,
                },
              },
              keyword: 'Double Attack',
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'Reading: the card itself is a red Character with a cost of 1 only if its cost is 1 (it is 2), so it is not a candidate; the cost is the current cost',
  ],
};
