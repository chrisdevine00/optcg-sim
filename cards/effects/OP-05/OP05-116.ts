import type { CardScript } from '../../src/dsl.ts';

/** OP05-116 Hino Bird Zap. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_116: CardScript = {
  cardId: 'OP05-116',
  textHash: '0d14afc71aa828',
  verified: {
    source: 'cards/overrides/OP05-116.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label: 'K.O. up to 1 opposing Character cost at most their Life count',
      kind: 'activate',
      when: 'main',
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
    {
      id: 'trigger',
      label: "Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [
        {
          do: {
            activate: {
              ability: 'main',
              of: 'self',
            },
          },
        },
      ],
    },
  ],
};
