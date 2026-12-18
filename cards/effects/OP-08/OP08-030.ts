import type { CardScript } from '../../src/dsl.ts';

/** OP08-030 Pedro. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_030: CardScript = {
  cardId: 'OP08-030',
  textHash: '06b616b509ecb0',
  verified: {
    source: 'cards/overrides/OP08-030.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-ko',
      label:
        '[On K.O.] Choose one: rest up to 1 opponent DON!!; or K.O. up to 1 opponent rested Character with cost 6 or less',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          chooseOne: [
            [
              {
                do: {
                  rest: {
                    from: 'donCostArea',
                    owner: 'opponent',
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
                  ko: {
                    from: 'characters',
                    owner: 'opponent',
                    filter: {
                      all: [
                        {
                          state: 'rested',
                        },
                        {
                          cost: {
                            lte: 6,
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
            ],
          ],
          labels: [
            "Rest up to 1 of your opponent's DON!!",
            "K.O. up to 1 of your opponent's rested Characters with a cost of 6 or less",
          ],
        },
      ],
    },
  ],
};
