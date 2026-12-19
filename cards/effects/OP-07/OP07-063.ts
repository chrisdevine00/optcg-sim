import type { CardScript } from '../../src/dsl.ts';

/** OP07-063 Capote. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_063: CardScript = {
  cardId: 'OP07-063',
  textHash: '12733def09463f',
  verified: {
    source: 'cards/overrides/OP07-063.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        "DON!! -1: if your Leader has the {Foxy Pirates} type, up to 1 of your opponent's Characters with a cost of 6 or less cannot attack until the end of your opponent's next turn",
      cost: [
        {
          donMinus: 1,
        },
      ],
      effect: [
        {
          if: {
            leader: {
              type: 'Foxy Pirates',
            },
          },
          then: [
            {
              do: {
                restrict: {
                  target: {
                    from: 'characters',
                    owner: 'opponent',
                    filter: {
                      cost: {
                        lte: 6,
                      },
                    },
                    pick: {
                      upTo: 1,
                    },
                  },
                  what: 'cannotAttack',
                  duration: 'untilEndOfOpponentsNextTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading: the Leader check follows the cost colon, so it is an effect condition: the DON!! -1 stays paid with another Leader',
  ],
};
