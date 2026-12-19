import type { CardScript } from '../../src/dsl.ts';

/** ST03-004 Gecko Moria. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST03_004: CardScript = {
  cardId: 'ST03-004',
  textHash: '0b977a71f9b997',
  verified: {
    source: 'cards/overrides/ST03-004.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Add up to 1 {The Seven Warlords of the Sea} or {Thriller Bark Pirates} Character with a cost of 4 or less other than [Gecko Moria] from your trash to your hand',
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
                      any: [
                        {
                          type: 'The Seven Warlords of the Sea',
                        },
                        {
                          type: 'Thriller Bark Pirates',
                        },
                      ],
                    },
                    {
                      cost: {
                        lte: 4,
                      },
                    },
                    {
                      not: {
                        name: 'Gecko Moria',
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
  rulings: ['QA-ST03 Q43: no card named [Gecko Moria] at all may be added'],
};
