import type { CardScript } from '../../src/dsl.ts';

/** EB01-042 Scarlet. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_042: CardScript = {
  cardId: 'EB01-042',
  textHash: '0f958ea5a205e7',
  verified: {
    source: 'cards/overrides/EB01-042.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'Trash this Character: play up to 1 {Dressrosa} Character with cost 3 or less other than [Scarlet] from your hand rested; then give up to 1 opposing Character -2 cost during this turn',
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
                      type: 'Dressrosa',
                    },
                    {
                      cost: {
                        lte: 3,
                      },
                    },
                    {
                      not: {
                        name: 'Scarlet',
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
        {
          do: {
            cost: {
              target: {
                from: 'characters',
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
              },
              amount: -2,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-EB01 Q16: the played card's [On Play] waits for the next wave and sees the -2 cost",
  ],
};
