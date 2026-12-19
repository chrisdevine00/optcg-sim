import type { CardScript } from '../../src/dsl.ts';

/** OP07-033 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_033: CardScript = {
  cardId: 'OP07-033',
  textHash: '092b8d44fa797f',
  verified: {
    source: 'cards/overrides/OP07-033.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'guard',
      label:
        "If you have 3 or more Characters, your Characters with a cost of 3 or less other than [Monkey.D.Luffy] cannot be K.O.'d by your opponent's effects",
      kind: 'permanent',
      conditions: [
        {
          cmp: [
            {
              count: {
                from: 'characters',
                owner: 'you',
              },
            },
            '>=',
            3,
          ],
        },
      ],
      apply: [
        {
          restrict: {
            target: {
              from: 'characters',
              owner: 'you',
              filter: {
                all: [
                  {
                    cost: {
                      lte: 3,
                    },
                  },
                  {
                    not: {
                      name: 'Monkey.D.Luffy',
                    },
                  },
                ],
              },
            },
            what: {
              cannotBeKOd: {
                cause: 'opponentEffect',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'Reading (as OP12-024 and OP11-005): the count is your Characters on the field (Luffy himself counts); the protection is live and covers Characters that arrive later; battle K.O.s and your own effects are not stopped',
  ],
};
