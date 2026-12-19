import type { CardScript } from '../../src/dsl.ts';

/** EB01-049 T-Bone. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_049: CardScript = {
  cardId: 'EB01-049',
  textHash: '0272c2603c310e',
  verified: {
    source: 'cards/overrides/EB01-049.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: "K.O. up to 1 of your opponent's Characters with a cost of 2 or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            ko: {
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
