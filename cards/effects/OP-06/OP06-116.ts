import type { CardScript } from '../../src/dsl.ts';

/** OP06-116 Reject. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_116: CardScript = {
  cardId: 'OP06-116',
  textHash: '00074d0835be23',
  verified: {
    source: 'cards/overrides/OP06-116.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'Choose one: K.O. up to 1 opponent Character with cost 5 or less; or if your opponent has 1 Life, deal 1 damage. Then add 1 Life card to your hand',
      kind: 'activate',
      when: 'main',
      effect: [
        {
          chooseOne: [
            [
              {
                do: {
                  ko: {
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
              {
                do: {
                  move: {
                    what: {
                      from: 'lifeTop',
                      owner: 'you',
                      pick: {
                        exactly: 1,
                      },
                    },
                    to: {
                      zone: 'hand',
                    },
                  },
                },
              },
            ],
            [
              {
                if: {
                  cmp: [
                    {
                      life: 'opponent',
                    },
                    '=',
                    1,
                  ],
                },
                then: [
                  {
                    do: {
                      damage: {
                        player: 'opponent',
                        n: 1,
                      },
                    },
                  },
                  {
                    do: {
                      move: {
                        what: {
                          from: 'lifeTop',
                          owner: 'you',
                          pick: {
                            exactly: 1,
                          },
                        },
                        to: {
                          zone: 'hand',
                        },
                      },
                    },
                  },
                ],
              },
            ],
          ],
          labels: [
            "K.O. up to 1 of your opponent's Characters with a cost of 5 or less",
            'If your opponent has 1 Life card, deal 1 damage to your opponent',
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Draw 1 card',
      kind: 'trigger',
      effect: [
        {
          do: {
            draw: 1,
          },
        },
      ],
    },
  ],
};
