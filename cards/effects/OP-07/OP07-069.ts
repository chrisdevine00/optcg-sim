import type { CardScript } from '../../src/dsl.ts';

/** OP07-069 Pickles. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_069: CardScript = {
  cardId: 'OP07-069',
  textHash: '02b303e962d81e',
  verified: {
    source: 'cards/overrides/OP07-069.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'guard',
      kind: 'permanent',
      label:
        "If your DON!! on the field are equal or fewer than your opponent's, your {Foxy Pirates} Characters other than [Pickles] cannot be K.O.'d by your opponent's effects",
      conditions: [
        {
          cmp: [
            {
              donOnField: 'you',
            },
            '<=',
            {
              donOnField: 'opponent',
            },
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
                    type: 'Foxy Pirates',
                  },
                  {
                    not: {
                      name: 'Pickles',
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
    'reading (audit R13): donOnField counts the cost area and given DON!!; Pickles does not protect itself, nor a second [Pickles]',
  ],
};
