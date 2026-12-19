import type { CardScript } from '../../src/dsl.ts';

/** OP05-106 Shura. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_106: CardScript = {
  cardId: 'OP05-106',
  textHash: '1e13d07d66977d',
  verified: {
    source: 'cards/overrides/OP05-106.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Look at 5; reveal up to 1 {Sky Island} card other than Shura and add it to your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                {
                  pick: {
                    upTo: 1,
                  },
                  filter: {
                    all: [
                      {
                        type: 'Sky Island',
                      },
                      {
                        not: {
                          name: 'Shura',
                        },
                      },
                    ],
                  },
                  reveal: true,
                  to: 'hand',
                },
              ],
              rest: 'bottomAnyOrder',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Play this card',
      kind: 'trigger',
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'self',
                owner: 'you',
              },
            },
          },
        },
      ],
    },
  ],
};
