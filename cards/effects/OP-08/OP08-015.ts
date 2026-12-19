import type { CardScript } from '../../src/dsl.ts';

/** OP08-015 Dr.Kureha. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_015: CardScript = {
  cardId: 'OP08-015',
  textHash: '1d9230e973eb33',
  verified: {
    source: 'cards/overrides/OP08-015.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 4; reveal up to 1 [Tony Tony.Chopper] or {Drum Kingdom} card other than [Dr.Kureha] and add it to your hand; rest to the bottom in any order',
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
                            name: 'Tony Tony.Chopper',
                          },
                          {
                            type: 'Drum Kingdom',
                          },
                        ],
                      },
                      {
                        not: {
                          name: 'Dr.Kureha',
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
