import type { CardScript } from '../../src/dsl.ts';

/** P-059 The World's Continuation. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_059: CardScript = {
  cardId: 'P-059',
  textHash: '0f65c14a4943bb',
  verified: {
    source: 'cards/overrides/P-059.json (card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'If your Leader is [Uta], you may return any number of your Characters to the hand; up to 1 of your Leader or Characters gains +2000 power this battle for every one returned',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          if: {
            leader: {
              name: 'Uta',
            },
          },
          then: [
            {
              do: {
                select: {
                  from: 'characters',
                  owner: 'you',
                  pick: {
                    any: true,
                  },
                  bind: 'returned',
                },
              },
            },
            {
              if: {
                cmp: [
                  {
                    refCount: 'returned',
                  },
                  '>=',
                  1,
                ],
              },
              then: [
                {
                  do: {
                    power: {
                      target: {
                        from: ['leader', 'characters'],
                        owner: 'you',
                        filter: {
                          not: {
                            ref: 'returned',
                          },
                        },
                        pick: {
                          upTo: 1,
                        },
                      },
                      amount: {
                        mul: [
                          {
                            refCount: 'returned',
                          },
                          2000,
                        ],
                      },
                      duration: 'battle',
                    },
                  },
                },
                {
                  do: {
                    move: {
                      what: {
                        from: 'characters',
                        owner: 'you',
                        filter: {
                          ref: 'returned',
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
        },
      ],
    },
  ],
  rulings: [
    'reading: "you may return any number" is the pick itself (choosing none is the decline); the bonus is +2000 times the Characters chosen to return, and a Character chosen to return cannot be the one that receives it (the choice is bound first, then counted, because a returned card has a new instance and no longer counts); if the return is replaced the bonus still counts',
    'reading: returning the attacked Character ends the battle, so the bonus then does nothing',
  ],
};
