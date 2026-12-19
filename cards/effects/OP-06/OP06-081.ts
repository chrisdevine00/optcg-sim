import type { CardScript } from '../../src/dsl.ts';

/** OP06-081 Absalom. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_081: CardScript = {
  cardId: 'OP06-081',
  textHash: '03ae8d70fafbcf',
  verified: {
    source:
      'cards/overrides/OP06-081.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Return 2 cards from your trash to the bottom of your deck in any order: K.O. up to 1 Character with a cost of 2 or less',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          move: {
            from: 'trash',
            owner: 'you',
            pick: {
              exactly: 2,
            },
          },
          to: {
            zone: 'deck',
            position: 'bottom',
          },
        },
      ],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'any',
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
  rulings: [
    'reading: either player\'s Character (no "your opponent\'s"), this Character included; the cost needs 2 cards in the trash',
  ],
};
