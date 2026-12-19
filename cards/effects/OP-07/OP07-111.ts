import type { CardScript } from '../../src/dsl.ts';

/** OP07-111 Lilith. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_111: CardScript = {
  cardId: 'OP07-111',
  textHash: '165211ae00ce23',
  verified: {
    source: 'cards/overrides/OP07-111.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label: 'Look at 5; add up to 1 {Egghead} card other than [Lilith] to your hand',
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                {
                  pick: {
                    upTo: 1,
                  },
                  filter: {
                    all: [
                      {
                        type: 'Egghead',
                      },
                      {
                        not: {
                          name: 'Lilith',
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
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'If your Leader is [Vegapunk], play this card',
      effect: [
        {
          if: {
            leader: {
              name: 'Vegapunk',
            },
          },
          then: [
            {
              do: {
                play: {
                  what: {
                    from: 'self',
                    owner: 'you',
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading (QA-OP07 Q30): the card added is revealed; the search may take nothing (CR 8-4-4-2); the rest go to the bottom in any order',
  ],
};
