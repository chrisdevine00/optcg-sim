import type { CardScript } from '../../src/dsl.ts';

/** OP04-034 Lao.G. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_034: CardScript = {
  cardId: 'OP04-034',
  textHash: '11ecd6036acfe3',
  verified: {
    source:
      'cards/overrides/OP04-034.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'end-of-turn',
      label:
        "[End of Your Turn] If you have 3 or more active DON!! cards, K.O. up to 1 of your opponent's rested Characters with a cost of 3 or less",
      kind: 'auto',
      when: ['endOfYourTurn'],
      effect: [
        {
          if: {
            cmp: [
              {
                donOnField: 'you',
                state: 'active',
              },
              '>=',
              3,
            ],
          },
          then: [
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
      ],
    },
  ],
  rulings: [
    'QA-OP04 Q25: DON!! cards set active by another of your [End of Your Turn] effects count',
  ],
};
