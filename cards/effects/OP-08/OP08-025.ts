import type { CardScript } from '../../src/dsl.ts';

/** OP08-025 Shishilian. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_025: CardScript = {
  cardId: 'OP08-025',
  textHash: '092180cdf62bea',
  verified: {
    source: 'cards/overrides/OP08-025.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Up to 1 opponent rested Character with cost 3 or less skips its next Refresh Phase',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            skipRefresh: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                all: [
                  {
                    state: 'rested',
                  },
                  {
                    cost: {
                      lte: 3,
                    },
                  },
                ],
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
