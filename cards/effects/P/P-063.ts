import type { CardScript } from '../../src/dsl.ts';

/** P-063 Jinbe. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_063: CardScript = {
  cardId: 'P-063',
  textHash: '14149849118ae9',
  verified: {
    source: 'cards/overrides/P-063.json (card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: "Rest up to 1 of your opponent's Characters with a cost of 1 or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 1,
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
