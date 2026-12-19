import type { CardScript } from '../../src/dsl.ts';

/** OP06-068 Vinsmoke Reiju. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_068: CardScript = {
  cardId: 'OP06-068',
  textHash: '10f060b0c87102',
  verified: {
    source:
      'cards/overrides/OP06-068.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'swap',
      label:
        'DON!! −1, trash this Character: if your Leader has the {GERMA 66} type, play up to 1 [Vinsmoke Reiju] with a cost of 4 from your hand or trash',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          donMinus: 1,
        },
        {
          trashSelf: true,
        },
      ],
      effect: [
        {
          if: {
            leader: {
              type: 'GERMA 66',
            },
          },
          then: [
            {
              do: {
                play: {
                  what: {
                    from: ['hand', 'trash'],
                    owner: 'you',
                    filter: {
                      all: [
                        {
                          name: 'Vinsmoke Reiju',
                        },
                        {
                          cost: {
                            eq: 4,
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
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'as OP06-064; QA-OP06 Q60: the cost-4 Reiju played by this effect fires its [On Play] and a draw to 8 by OP06-042 follows',
  ],
};
