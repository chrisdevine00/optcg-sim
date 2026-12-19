import type { CardScript } from '../../src/dsl.ts';

/** OP07-116 Blaze Slice. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_116: CardScript = {
  cardId: 'OP07-116',
  textHash: '15cfb1dbf2dc43',
  verified: {
    source: 'cards/overrides/OP07-116.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main-counter',
      kind: 'activate',
      when: ['main', 'counter'],
      label:
        'Up to 1 Leader or Character gains +1000 power during this turn; if the opponent has 2 or less Life cards, rest up to 1 of their Characters with cost 4 or less',
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              amount: 1000,
              duration: 'thisTurn',
            },
          },
        },
        {
          if: {
            cmp: [
              {
                life: 'opponent',
              },
              '<=',
              2,
            ],
          },
          then: [
            {
              do: {
                rest: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: {
                    cost: {
                      lte: 4,
                    },
                  },
                  pick: {
                    upTo: 1,
                  },
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      label: "Rest up to 1 of the opponent's Characters with cost 4 or less",
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 4,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
};
