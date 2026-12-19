import type { CardScript } from '../../src/dsl.ts';

/** OP06-021. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_021: CardScript = {
  cardId: 'OP06-021',
  textHash: '15df975e7a31d0',
  verified: {
    source: 'cards/overrides/OP06-021.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'Choose one: rest up to 1 opponent Character with cost 4 or less / -1 cost to up to 1 opponent Character this turn',
      kind: 'activate',
      when: 'activateMain',
      effect: [
        {
          chooseOne: [
            [
              {
                do: {
                  rest: {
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
                },
              },
            ],
            [
              {
                do: {
                  cost: {
                    target: {
                      from: 'characters',
                      owner: 'opponent',
                      pick: {
                        upTo: 1,
                      },
                    },
                    amount: -1,
                    duration: 'thisTurn',
                  },
                },
              },
            ],
          ],
          labels: [
            "Rest up to 1 of your opponent's Characters with a cost of 4 or less",
            "Give up to 1 of your opponent's Characters -1 cost during this turn",
          ],
        },
      ],
      oncePerTurn: true,
    },
  ],
};
