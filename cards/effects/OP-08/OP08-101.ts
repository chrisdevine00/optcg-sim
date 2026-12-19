import type { CardScript } from '../../src/dsl.ts';

/** OP08-101 Charlotte Angel. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_101: CardScript = {
  cardId: 'OP08-101',
  textHash: '03d4b23e078b94',
  verified: {
    source: 'cards/overrides/OP08-101.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may trash 1 card from the top of your Life cards: if your Leader has the {Big Mom Pirates} type, add 1 card from the top of your deck to the top of your Life cards at the end of this turn',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [
        {
          trashLife: 1,
        },
      ],
      effect: [
        {
          if: {
            leader: {
              type: 'Big Mom Pirates',
            },
          },
          then: [
            {
              delayed: {
                at: 'endOfThisTurn',
              },
              do: [
                {
                  do: {
                    move: {
                      what: {
                        from: 'deckTop',
                        owner: 'you',
                        pick: {
                          exactly: 1,
                        },
                      },
                      to: {
                        zone: 'life',
                        position: 'top',
                      },
                    },
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
