import type { CardScript } from '../../src/dsl.ts';

/** ST38-007 Miss.MerryChristmas(Drophy). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST38_007: CardScript = {
  cardId: 'ST38-007',
  textHash: '109e7cad0df150',
  verified: {
    source: 'cards/overrides/ST38-007.json (card text in cards/data)',
    date: '2026-12-15',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-ko',
      label: 'If you have 4 or less cards in your hand, draw 1 card',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          if: {
            cmp: [
              {
                hand: 'you',
              },
              '<=',
              4,
            ],
          },
          then: [
            {
              do: {
                draw: 1,
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    "QA-ST38 ST38-007: K.O.'d by the ST38-001 Leader with 4 cards in hand, the Leader's draw comes first, so the hand is 5 and nothing is drawn",
  ],
};
