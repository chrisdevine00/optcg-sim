import type { CardScript } from '../../src/dsl.ts';

/** ST11-003 Backlight. Scripted from the verified text in cards/data (ST-10-14 group 1). */
export const ST11_003: CardScript = {
  cardId: 'ST11-003',
  textHash: '02990a2945de10',
  verified: {
    source: 'cards/overrides/ST11-003.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'If your Leader is [Uta], choose one: rest up to 1 opponent Character with cost 5 or less, or K.O. up to 1 rested opponent Character with cost 5 or less',
      kind: 'activate',
      when: 'main',
      effect: [
        {
          if: {
            leader: {
              name: 'Uta',
            },
          },
          then: [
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
                            lte: 5,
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
                                lte: 5,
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
                "Rest up to 1 of your opponent's Characters with a cost of 5 or less",
                "K.O. up to 1 of your opponent's rested Characters with a cost of 5 or less",
              ],
            },
          ],
        },
      ],
    },
  ],
};
