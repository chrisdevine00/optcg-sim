import type { CardScript } from '../../src/dsl.ts';

/** OP06-075 Count Battler. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_075: CardScript = {
  cardId: 'OP06-075',
  textHash: '083f4e8607926d',
  verified: {
    source:
      'cards/overrides/OP06-075.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: "DON!! −1: rest up to 2 of your opponent's Characters with a cost of 2 or less",
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          donMinus: 1,
        },
      ],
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
                upTo: 2,
              },
            },
          },
        },
      ],
    },
  ],
};
