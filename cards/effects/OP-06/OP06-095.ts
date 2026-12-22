import type { CardScript } from '../../src/dsl.ts';

/** OP06-095 Shadows Asgard. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_095: CardScript = {
  cardId: 'OP06-095',
  textHash: '0dae2eefc612a9',
  verified: {
    source: 'cards/overrides/OP06-095.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'Leader +1000; you may K.O. any number of your {Thriller Bark Pirates} Characters with cost 2 or less; Leader +1000 for each',
      kind: 'activate',
      when: ['main', 'counter'],
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'leader',
                owner: 'you',
              },
              amount: 1000,
              duration: 'thisTurn',
            },
          },
        },
        {
          do: {
            select: {
              from: 'characters',
              owner: 'you',
              filter: {
                all: [
                  {
                    type: 'Thriller Bark Pirates',
                  },
                  {
                    cost: {
                      lte: 2,
                    },
                  },
                ],
              },
              pick: {
                any: true,
              },
              bind: 'koed',
            },
          },
        },
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'you',
              filter: {
                ref: 'koed',
              },
            },
          },
          label: 'kod',
        },
        {
          do: {
            power: {
              target: {
                from: 'leader',
                owner: 'you',
              },
              amount: {
                mul: [
                  {
                    didCount: 'kod',
                  },
                  1000,
                ],
              },
              duration: 'thisTurn',
            },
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
  rulings: [
    "Owner (OP-06.19, 2026-12-21): only the Characters actually K.O.'d count (`didCount`); one saved by protection or a replacement adds nothing",
  ],
};
