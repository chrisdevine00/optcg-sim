import type { CardScript } from '../../src/dsl.ts';

/** OP05-118 Kaido. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_118: CardScript = {
  cardId: 'OP05-118',
  textHash: '1d0fec40ef1c07',
  verified: {
    source: 'cards/overrides/OP05-118.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'If your opponent has 3 or less Life, draw 4 cards',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            cmp: [
              {
                life: 'opponent',
              },
              '<=',
              3,
            ],
          },
          then: [
            {
              do: {
                draw: 4,
              },
            },
          ],
        },
      ],
    },
  ],
};
