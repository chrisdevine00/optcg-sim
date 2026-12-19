import type { CardScript } from '../../src/dsl.ts';

/** OP07-020 Aladine. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_020: CardScript = {
  cardId: 'OP07-020',
  textHash: '09889e922d20d0',
  verified: {
    source: 'cards/overrides/OP07-020.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-ko',
      label:
        'If your Leader has the [Fish-Man] type, play up to 1 [Fish-Man] or [Merfolk] type Character with a cost of 3 or less from your hand',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          if: {
            leader: {
              type: 'Fish-Man',
            },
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
                          category: ['Character'],
                        },
                        {
                          any: [
                            {
                              type: 'Fish-Man',
                            },
                            {
                              type: 'Merfolk',
                            },
                          ],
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
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    "Reading: the Leader condition is on the Leader's type only ({Fish-Man}, not {Merfolk}); the pick is on public facts (type, cost) and is asked even with no match in hand",
  ],
};
