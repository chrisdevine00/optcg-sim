import type { CardScript } from '../../src/dsl.ts';

/** OP05-102 Gedatsu. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_102: CardScript = {
  cardId: 'OP05-102',
  textHash: '0fcb6de8c1ec32',
  verified: {
    source: 'cards/overrides/OP05-102.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'K.O. up to 1 opposing Character cost at most their Life count',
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
                  lte: {
                    life: 'opponent',
                  },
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
