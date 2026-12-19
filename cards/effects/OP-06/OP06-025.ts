import type { CardScript } from '../../src/dsl.ts';

/** OP06-025. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_025: CardScript = {
  cardId: 'OP06-025',
  textHash: '0dd72e4b1a3cde',
  verified: {
    source: 'cards/overrides/OP06-025.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 4; reveal up to 1 {Fish-Man} or {Merfolk} card other than [Camie] to hand; rest to the bottom',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 4,
              take: [
                {
                  pick: {
                    upTo: 1,
                  },
                  filter: {
                    all: [
                      {
                        any: [
                          {
                            type: 'Fish-Man',
                          },
                          {
                            type: 'Merfolk',
                          },
                        ],
                      },
                      {
                        not: {
                          name: 'Camie',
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
