import type { CardScript } from '../../src/dsl.ts';

/** OP07-091 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_091: CardScript = {
  cardId: 'OP07-091',
  textHash: '1384e22e487177',
  verified: {
    source: 'cards/overrides/OP07-091.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      kind: 'auto',
      when: ['whenAttacking'],
      label:
        "Trash up to 1 of the opponent's Characters with cost 2 or less; place any number of cost 4+ Characters from your trash at the bottom of your deck; +1000 power per 3 placed",
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'opponent',
                filter: {
                  cost: {
                    lte: 2,
                  },
                },
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'trash',
              },
            },
          },
        },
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
                      cost: {
                        gte: 4,
                      },
                    },
                  ],
                },
                pick: {
                  any: true,
                },
                bind: 'placed',
              },
              to: {
                zone: 'deck',
                position: 'bottom',
              },
            },
          },
        },
        {
          do: {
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
                        refCount: 'placed',
                      },
                      3,
                    ],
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
  ],
};
