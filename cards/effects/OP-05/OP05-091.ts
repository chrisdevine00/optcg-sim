import type { CardScript } from '../../src/dsl.ts';

/** OP05-091 Rebecca. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_091: CardScript = {
  cardId: 'OP05-091',
  textHash: '1bedd057263a72',
  verified: {
    source: 'cards/overrides/OP05-091.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label:
        'Add up to 1 black Character cost 3 to 7 other than Rebecca from trash; then play up to 1 black Character cost 3 or less from hand rested',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'trash',
                owner: 'you',
                filter: {
                  all: [
                    {
                      category: ['Character'],
                    },
                    {
                      color: 'Black',
                    },
                    {
                      cost: {
                        gte: 3,
                      },
                    },
                    {
                      cost: {
                        lte: 7,
                      },
                    },
                    {
                      not: {
                        name: 'Rebecca',
                      },
                    },
                  ],
                },
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'hand',
              },
            },
          },
        },
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [
                    {
                      category: ['Character'],
                    },
                    {
                      color: 'Black',
                    },
                    {
                      cost: {
                        lte: 3,
                      },
                    },
                  ],
                },
                pick: {
                  upTo: 1,
                },
              },
              rested: true,
            },
          },
        },
      ],
    },
  ],
};
