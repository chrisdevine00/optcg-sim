import type { CardScript } from '../../src/dsl.ts';

/** OP06-030. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_030: CardScript = {
  cardId: 'OP06-030',
  textHash: '1a46503c439995',
  verified: {
    source: 'cards/overrides/OP06-030.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "If your Leader has the {New Fish-Man Pirates} type, cannot be K.O.'d in battle and +2000 power until your next turn; then add 1 Life to hand",
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          if: {
            leader: {
              type: 'New Fish-Man Pirates',
            },
          },
          then: [
            {
              do: {
                restrict: {
                  target: {
                    from: 'self',
                    owner: 'you',
                  },
                  what: {
                    cannotBeKOd: {
                      cause: 'battle',
                    },
                  },
                  duration: 'untilStartOfYourNextTurn',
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
                  amount: 2000,
                  duration: 'untilStartOfYourNextTurn',
                },
              },
            },
            {
              do: {
                move: {
                  what: {
                    from: 'lifeTop',
                    owner: 'you',
                    pick: {
                      exactly: 1,
                    },
                  },
                  to: {
                    zone: 'hand',
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
};
