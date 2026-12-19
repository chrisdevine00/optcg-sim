import type { CardScript } from '../../src/dsl.ts';

/** OP06-069 Vinsmoke Reiju. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_069: CardScript = {
  cardId: 'OP06-069',
  textHash: '0cac94cd1ed2c8',
  verified: {
    source:
      'cards/overrides/OP06-069.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "If you have DON!! equal or fewer than your opponent's and 5 or less cards in your hand, draw 2 cards",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            all: [
              {
                cmp: [
                  {
                    donOnField: 'you',
                  },
                  '<=',
                  {
                    donOnField: 'opponent',
                  },
                ],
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
          },
          then: [
            {
              do: {
                draw: 2,
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading: the hand size is read when the effect resolves, after this card has left the hand; 5 qualifies',
  ],
};
