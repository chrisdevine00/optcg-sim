import type { CardScript } from '../../src/dsl.ts';

/** EB01-015 Scratchmen Apoo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_015: CardScript = {
  cardId: 'EB01-015',
  textHash: '121cd84417c335',
  verified: {
    source: 'cards/overrides/EB01-015.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: "Rest up to 1 of your opponent's Characters with a cost of 2 or less",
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
                  lte: 2,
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
