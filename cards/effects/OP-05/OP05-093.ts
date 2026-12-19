import type { CardScript } from '../../src/dsl.ts';

/** OP05-093 Rob Lucci. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_093: CardScript = {
  cardId: 'OP05-093',
  textHash: '12cf526920c7a5',
  verified: {
    source: 'cards/overrides/OP05-093.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Place 3 trash cards at the bottom of the deck: K.O. up to 1 opposing Character cost 2 or less and up to 1 cost 1 or less',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          move: {
            from: 'trash',
            owner: 'you',
            pick: {
              exactly: 3,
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
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 2,
                },
              },
              pick: {
                upTo: 1,
              },
              bind: 'first',
            },
          },
        },
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                all: [
                  {
                    cost: {
                      lte: 1,
                    },
                  },
                  {
                    not: {
                      ref: 'first',
                    },
                  },
                ],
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
