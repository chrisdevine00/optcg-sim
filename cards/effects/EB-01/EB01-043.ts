import type { CardScript } from '../../src/dsl.ts';

/** EB01-043 Spandine. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_043: CardScript = {
  cardId: 'EB01-043',
  textHash: '10f99073d758d7',
  verified: {
    source: 'cards/overrides/EB01-043.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Place 3 {CP} cards from your trash at the bottom of your deck: play up to 1 {CP} Character with cost 4 or less other than [Spandine] from your trash rested',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          move: {
            from: 'trash',
            owner: 'you',
            filter: {
              typeIncludes: 'CP',
            },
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
            play: {
              what: {
                from: 'trash',
                owner: 'you',
                filter: {
                  all: [
                    {
                      category: ['Character'],
                    },
                    {
                      typeIncludes: 'CP',
                    },
                    {
                      cost: {
                        lte: 4,
                      },
                    },
                    {
                      not: {
                        name: 'Spandine',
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
