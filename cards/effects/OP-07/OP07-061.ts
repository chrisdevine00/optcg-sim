import type { CardScript } from '../../src/dsl.ts';

/** OP07-061 Vinsmoke Sanji. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_061: CardScript = {
  cardId: 'OP07-061',
  textHash: '0a218fc1144c9c',
  verified: {
    source: 'cards/overrides/OP07-061.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label: 'DON!! -1: if your Leader has the {The Vinsmoke Family} type, draw 1 card',
      cost: [
        {
          donMinus: 1,
        },
      ],
      effect: [
        {
          if: {
            leader: {
              type: 'The Vinsmoke Family',
            },
          },
          then: [
            {
              do: {
                draw: 1,
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading: the Leader check follows the cost colon, so it is an effect condition: the DON!! -1 stays paid with another Leader',
  ],
};
