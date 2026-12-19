import type { CardScript } from '../../src/dsl.ts';

/** OP06-006. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_006: CardScript = {
  cardId: 'OP06-006',
  textHash: '0c30019f755235',
  verified: {
    source: 'cards/overrides/OP06-006.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        '[DON!! x1] +1000 until your next turn; at the end of this turn trash 1 of your {FILM} Characters',
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'self',
                owner: 'you',
              },
              amount: 1000,
              duration: 'untilStartOfYourNextTurn',
            },
          },
        },
        {
          delayed: {
            at: 'endOfThisTurn',
          },
          do: [
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'you',
                    filter: {
                      type: 'FILM',
                    },
                    pick: {
                      exactly: 1,
                    },
                  },
                  to: {
                    zone: 'trash',
                  },
                },
              },
            },
          ],
        },
      ],
      conditions: [
        {
          donGiven: 1,
        },
      ],
    },
  ],
  rulings: ['QA-OP06 Q2: the delayed trash is still done when Saga has left the field'],
};
