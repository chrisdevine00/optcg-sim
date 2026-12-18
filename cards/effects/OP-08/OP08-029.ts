import type { CardScript } from '../../src/dsl.ts';

/** OP08-029 Pekoms. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_029: CardScript = {
  cardId: 'OP08-029',
  textHash: '183c96c9587dec',
  verified: {
    source: 'cards/overrides/OP08-029.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'guard',
      label:
        "If this Character is active, your {Minks} Characters with cost 3 or less other than [Pekoms] cannot be K.O.'d by effects",
      kind: 'permanent',
      conditions: [
        {
          self: {
            state: 'active',
          },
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
                    type: 'Minks',
                  },
                  {
                    cost: {
                      lte: 3,
                    },
                  },
                  {
                    not: {
                      name: 'Pekoms',
                    },
                  },
                ],
              },
              pick: {
                upTo: 1,
              },
            },
            what: {
              cannotBeKOd: {
                cause: 'effect',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: "by effects" is either player\'s effects (a K.O. cost included), as OP11-005',
  ],
};
