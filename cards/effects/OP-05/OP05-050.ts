import type { CardScript } from '../../src/dsl.ts';

/** OP05-050 Hina. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_050: CardScript = {
  cardId: 'OP05-050',
  textHash: '0b5f2156fe5cf8',
  verified: {
    source: 'cards/overrides/OP05-050.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Draw 1 card if you have 5 or less cards in your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            cmp: [
              {
                hand: 'you',
              },
              '<=',
              5,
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
};
