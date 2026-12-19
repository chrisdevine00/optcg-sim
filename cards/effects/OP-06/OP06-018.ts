import type { CardScript } from '../../src/dsl.ts';

/** OP06-018. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_018: CardScript = {
  cardId: 'OP06-018',
  textHash: '04fe5722f651f6',
  verified: {
    source: 'cards/overrides/OP06-018.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        '+3000 power to up to 1 Leader or Character; then if your opponent has a Character with 7000 power or more, +1000 to up to 1',
      kind: 'activate',
      when: 'main',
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
              amount: 3000,
              duration: 'thisTurn',
            },
          },
        },
        {
          if: {
            exists: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                power: {
                  gte: 7000,
                },
              },
            },
          },
          then: [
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
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: 'K.O. up to 1 opponent Character with 5000 power or less',
      kind: 'trigger',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                power: {
                  lte: 5000,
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
  rulings: ['QA-OP06 Q8: the two boosts may go to different cards'],
};
