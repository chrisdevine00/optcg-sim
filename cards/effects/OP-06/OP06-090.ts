import type { CardScript } from '../../src/dsl.ts';

/** OP06-090 Dr. Hogback. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_090: CardScript = {
  cardId: 'OP06-090',
  textHash: '00a85768a0c98b',
  verified: {
    source: 'cards/overrides/OP06-090.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Return 2 cards from your trash to the bottom of your deck: add up to 1 {Thriller Bark Pirates} card other than [Dr. Hogback] from your trash to your hand',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          move: {
            from: 'trash',
            owner: 'you',
            pick: {
              exactly: 2,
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
            move: {
              what: {
                from: 'trash',
                owner: 'you',
                filter: {
                  all: [
                    {
                      type: 'Thriller Bark Pirates',
                    },
                    {
                      not: {
                        name: 'Dr. Hogback',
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
      ],
    },
  ],
};
