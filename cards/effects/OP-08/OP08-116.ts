import type { CardScript } from '../../src/dsl.ts';

/** OP08-116 Burn Bazooka. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_116: CardScript = {
  cardId: 'OP08-116',
  textHash: '1ed7b9291dafb3',
  verified: {
    source: 'cards/overrides/OP08-116.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then, you may add 1 card from the top or bottom of your Life cards to your hand. If you do, add up to 1 [Shandian Warrior] type card from your hand to the top of your Life cards face-up',
      kind: 'activate',
      when: 'counter',
      effect: [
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
              amount: 4000,
              duration: 'battle',
            },
          },
        },
        {
          if: {
            cmp: [
              {
                life: 'you',
              },
              '>=',
              1,
            ],
          },
          then: [
            {
              may: [
                {
                  do: {
                    move: {
                      what: {
                        from: 'lifeTopOrBottom',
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
              label: 'took',
            },
            {
              ifDid: 'took',
              then: [
                {
                  do: {
                    move: {
                      what: {
                        from: 'hand',
                        owner: 'you',
                        filter: {
                          type: 'Shandian Warrior',
                        },
                        pick: {
                          upTo: 1,
                        },
                      },
                      to: {
                        zone: 'life',
                        position: 'top',
                        faceUp: true,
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
