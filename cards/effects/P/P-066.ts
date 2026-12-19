import type { CardScript } from '../../src/dsl.ts';

/** P-066 Boa Hancock. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_066: CardScript = {
  cardId: 'P-066',
  textHash: '033900ffaab5b5',
  verified: {
    source: 'cards/overrides/P-066.json (card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'kuja-boost',
      label:
        'If you have 5 or less cards in your hand, all of your {Kuja Pirates} Characters gain +1000 power',
      kind: 'permanent',
      conditions: [
        {
          yourTurn: true,
        },
        {
          cmp: [
            {
              hand: 'you',
            },
            '<=',
            5,
          ],
        },
      ],
      apply: [
        {
          power: {
            target: {
              from: 'characters',
              owner: 'you',
              filter: {
                type: 'Kuja Pirates',
              },
            },
            amount: 1000,
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (EB01-024, same shape): Boa Hancock is a {Kuja Pirates} Character herself and gets the +1000 too',
  ],
};
