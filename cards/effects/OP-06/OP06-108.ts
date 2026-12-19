import type { CardScript } from '../../src/dsl.ts';

/** OP06-108 Tenguyama Hitetsu. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_108: CardScript = {
  cardId: 'OP06-108',
  textHash: '0108de10a6bfdd',
  verified: {
    source: 'cards/overrides/OP06-108.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'trigger',
      label:
        'Up to 1 of your {Land of Wano} Leader or Character cards gains +2000 power during this turn',
      kind: 'trigger',
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                filter: {
                  type: 'Land of Wano',
                },
                pick: {
                  upTo: 1,
                },
              },
              amount: 2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
