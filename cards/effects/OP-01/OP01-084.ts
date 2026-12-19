import type { CardScript } from '../../src/dsl.ts';

/** OP01-084 Mr.2.Bon.Kurei(Bentham). Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g4.md). */
export const OP01_084: CardScript = {
  cardId: 'OP01-084',
  textHash: '066a8ddb8e3a6e',
  verified: {
    source: 'cards/overrides/OP01-084.json (Limitless OP-01 text page and card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        '[DON!! x1] [When Attacking] Look at 5; reveal up to 1 "Baroque Works" type Event and add it to your hand; the rest at the bottom in any order',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                {
                  pick: {
                    upTo: 1,
                  },
                  filter: {
                    all: [
                      {
                        category: ['Event'],
                      },
                      {
                        type: 'Baroque Works',
                      },
                    ],
                  },
                  reveal: true,
                  to: 'hand',
                },
              ],
              rest: 'bottomAnyOrder',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q64: any color of Event; Q65: no Baroque Works Event, all 5 go to the bottom in any order',
  ],
};
