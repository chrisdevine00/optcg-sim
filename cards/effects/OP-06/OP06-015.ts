import type { CardScript } from '../../src/dsl.ts';

/** OP06-015. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_015: CardScript = {
  cardId: 'OP06-015',
  textHash: '03c628589bf7d4',
  verified: {
    source: 'cards/overrides/OP06-015.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may trash 1 of your Characters with 6000 power or more: play up to 1 {FILM} Character with 2000 to 5000 power from your trash rested',
      kind: 'activate',
      when: 'activateMain',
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
                      type: 'FILM',
                    },
                    {
                      power: {
                        gte: 2000,
                      },
                    },
                    {
                      power: {
                        lte: 5000,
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
      oncePerTurn: true,
      cost: [
        {
          trash: {
            from: 'characters',
            owner: 'you',
            filter: {
              power: {
                gte: 6000,
              },
            },
            pick: {
              exactly: 1,
            },
          },
        },
      ],
    },
  ],
};
