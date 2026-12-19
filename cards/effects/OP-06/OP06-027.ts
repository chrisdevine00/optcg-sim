import type { CardScript } from '../../src/dsl.ts';

/** OP06-027. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_027: CardScript = {
  cardId: 'OP06-027',
  textHash: '14cd894bcb00b4',
  verified: {
    source: 'cards/overrides/OP06-027.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-ko',
      label: 'Rest up to 1 opponent Character with cost 3 or less',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 3,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
};
