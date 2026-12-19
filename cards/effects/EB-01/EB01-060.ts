import type { CardScript } from '../../src/dsl.ts';

/** EB01-060 Did Someone Say...Kami?. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_060: CardScript = {
  cardId: 'EB01-060',
  textHash: '08f3686b39f7df',
  verified: {
    source: 'cards/overrides/EB01-060.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'Play up to 1 [Enel] with a cost of 7 or less from your hand or trash; then trash cards from the top of your Life until you have 1',
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            play: {
              what: {
                from: ['hand', 'trash'],
                owner: 'you',
                filter: {
                  all: [
                    {
                      category: ['Character'],
                    },
                    {
                      name: 'Enel',
                    },
                    {
                      cost: {
                        lte: 7,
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
            trashLifeUntil: 1,
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Draw 2 cards and trash 1 card from your hand',
      kind: 'trigger',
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
  rulings: ['QA-EB01 Q24: with 1 or 0 Life cards the Life is unchanged (EB01-059 trashLifeUntil)'],
};
