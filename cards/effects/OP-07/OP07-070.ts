import type { CardScript } from '../../src/dsl.ts';

/** OP07-070 Big Bun. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_070: CardScript = {
  cardId: 'OP07-070',
  textHash: '05bae03b177312',
  verified: {
    source: 'cards/overrides/OP07-070.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        "If your DON!! on the field are equal or fewer than your opponent's, play up to 1 {Foxy Pirates} card with a cost of 4 or less from your hand",
      effect: [
        {
          if: {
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
          then: [
            {
              do: {
                play: {
                  what: {
                    from: 'hand',
                    owner: 'you',
                    filter: {
                      all: [
                        {
                          type: 'Foxy Pirates',
                        },
                        {
                          cost: {
                            lte: 4,
                          },
                        },
                        {
                          category: ['Character', 'Stage'],
                        },
                      ],
                    },
                    pick: {
                      upTo: 1,
                    },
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
    'reading (audit R13, R15): donOnField counts the cost area and given DON!!; a Foxy Pirates Character or Stage may be played, an Event is not',
  ],
};
