import type { CardScript } from '../../src/dsl.ts';

/** OP02-036 Nami. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP02_036: CardScript = {
  cardId: 'OP02-036',
  textHash: '1cd2919b5e6004',
  verified: {
    source: 'cards/overrides/OP02-036.json (Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'look',
      kind: 'auto',
      when: ['onPlay', 'whenAttacking'],
      label:
        'You may rest 1 DON!!: look at 3; reveal up to 1 {FILM} card other than [Nami] and add it to your hand; the rest to the bottom in any order',
      cost: [
        {
          restDon: 1,
        },
      ],
      effect: [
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
                        type: 'FILM',
                      },
                      {
                        not: {
                          name: 'Nami',
                        },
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
