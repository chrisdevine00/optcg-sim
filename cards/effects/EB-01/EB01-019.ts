import type { CardScript } from '../../src/dsl.ts';

/** EB01-019 Off-White. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_019: CardScript = {
  cardId: 'EB01-019',
  textHash: '15fa932fc235f8',
  verified: {
    source: 'cards/overrides/EB01-019.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Up to 1 Leader or Character gains +4000 power during this battle; then look at 3, reveal up to 1 {Donquixote Pirates} Character to hand, rest to the bottom',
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
          do: {
            lookAtTop: {
              n: 3,
              take: [
                {
                  pick: {
                    upTo: 1,
                  },
                  filter: {
                    all: [
                      {
                        category: ['Character'],
                      },
                      {
                        type: 'Donquixote Pirates',
                      },
                    ],
                  },
                  reveal: true,
                  to: 'hand',
                },
              ],
              rest: 'bottomAnyOrder',
            },
          },
        },
      ],
    },
  ],
};
