import type { CardScript } from '../../src/dsl.ts';

/** OP01-085 Mr.3(Galdino). Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g4.md). */
export const OP01_085: CardScript = {
  cardId: 'OP01-085',
  textHash: '1dce09ad7ba84d',
  verified: {
    source: 'cards/overrides/OP01-085.json (Limitless OP-01 text page and card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        '[On Play] If your Leader has the "Baroque Works" type, up to 1 of your opponent\'s Characters with a cost of 4 or less cannot attack until the end of your opponent\'s next turn',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            leader: {
              type: 'Baroque Works',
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
                        lte: 4,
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
    "QA-OP01 Q66: played on the opponent's turn the restriction ends at the end of that turn (RL-11)",
    'reading: "select" is a plain pick of up to 1 of the opponent\'s Characters; the Leader check is an effect if',
  ],
};
