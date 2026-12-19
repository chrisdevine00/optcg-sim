import type { CardScript } from '../../src/dsl.ts';

/** EB01-013 Kouzuki Hiyori. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_013: CardScript = {
  cardId: 'EB01-013',
  textHash: '0536ff6ad13d43',
  verified: {
    source: 'cards/overrides/EB01-013.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'play',
      label:
        'You may trash this Character: play up to 1 {Land of Wano} Character with cost 5 or less other than [Kouzuki Hiyori] from your hand; then draw 1',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          trashSelf: true,
        },
      ],
      effect: [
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
                      type: 'Land of Wano',
                    },
                    {
                      cost: {
                        lte: 5,
                      },
                    },
                    {
                      not: {
                        name: 'Kouzuki Hiyori',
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
        },
        {
          do: {
            draw: 1,
          },
        },
      ],
    },
  ],
};
