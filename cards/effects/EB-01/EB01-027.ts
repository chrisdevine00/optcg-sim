import type { CardScript } from '../../src/dsl.ts';

/** EB01-027 Mr.1(Daz.Bonez). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_027: CardScript = {
  cardId: 'EB01-027',
  textHash: '01b635be78832d',
  verified: {
    source: 'cards/overrides/EB01-027.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'event-boost',
      label:
        'If your Leader\'s type includes "Baroque Works", +1000 power for every 2 Events in your trash',
      kind: 'permanent',
      conditions: [
        {
          leader: {
            typeIncludes: 'Baroque Works',
          },
        },
      ],
      apply: [
        {
          power: {
            target: {
              from: 'self',
              owner: 'you',
            },
            amount: {
              mul: [
                {
                  div: [
                    {
                      count: {
                        from: 'trash',
                        owner: 'you',
                        filter: {
                          category: ['Event'],
                        },
                      },
                    },
                    2,
                  ],
                },
                1000,
              ],
            },
          },
        },
      ],
    },
    {
      id: 'on-play',
      label: 'Draw 2 cards and trash 1 card from your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            draw: 2,
          },
        },
        {
          do: {
            trashFromHand: {
              from: 'hand',
              owner: 'you',
              pick: {
                exactly: 1,
              },
            },
          },
        },
      ],
    },
  ],
};
