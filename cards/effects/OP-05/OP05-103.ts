import type { CardScript } from '../../src/dsl.ts';

/** OP05-103 Kotori. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_103: CardScript = {
  cardId: 'OP05-103',
  textHash: '1d3fc3a13a5f97',
  verified: {
    source: 'cards/overrides/OP05-103.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'If you have {Hotori}, K.O. up to 1 opposing Character cost at most their Life count',
      kind: 'auto',
      when: ['onPlay'],
      conditions: [
        {
          exists: {
            from: 'characters',
            owner: 'you',
            filter: {
              name: 'Hotori',
            },
          },
        },
      ],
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
