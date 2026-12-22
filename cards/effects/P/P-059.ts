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
              label: 'back',
            },
            {
              if: {
                cmp: [
                  {
                    didCount: 'back',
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
                        pick: {
                          upTo: 1,
                        },
                      },
                      amount: {
                        mul: [
                          {
                            didCount: 'back',
                          },
                          2000,
                        ],
                      },
                      duration: 'battle',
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
    'reading: "you may return any number" is the pick itself (choosing none is the decline); the Characters return first, then the bonus goes to up to 1 of your Leader or Characters on the field',
    'Owner (P.8, 2026-12-21): the bonus is +2000 for every Character actually returned (`didCount`); one that stays (protected or replaced) adds nothing',
    'reading: returning the attacked Character ends the battle, so the bonus then does nothing',
  ],
};
