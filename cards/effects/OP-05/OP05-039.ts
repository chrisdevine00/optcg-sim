import type { CardScript } from '../../src/dsl.ts';

/** OP05-039 Stick-Stickem Meteora. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_039: CardScript = {
  cardId: 'OP05-039',
  textHash: '11f09fe4e55319',
  verified: {
    source: 'cards/overrides/OP05-039.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'counter',
      label:
        "Up to 1 of your Leader or Character cards gains +4000 power during this battle; then K.O. up to 1 of your opponent's rested Characters with a cost of 3 or less",
      kind: 'activate',
      when: 'counter',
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
              amount: 4000,
              duration: 'battle',
            },
          },
        },
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                all: [
                  {
                    state: 'rested',
                  },
                  {
                    cost: {
                      lte: 3,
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
      ],
    },
    {
      id: 'trigger',
      label: "K.O. up to 1 of your opponent's rested Characters with a cost of 5 or less",
      kind: 'trigger',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                all: [
                  {
                    state: 'rested',
                  },
                  {
                    cost: {
                      lte: 5,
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
      ],
    },
  ],
  rulings: [
    'QA-OP05 Q18: K.O.ing the attacking Character with the [Counter] ends the battle without a Damage Step',
  ],
};
