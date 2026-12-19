import type { CardScript } from '../../src/dsl.ts';

/** OP06-064 Vinsmoke Niji. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_064: CardScript = {
  cardId: 'OP06-064',
  textHash: '012f4033973024',
  verified: {
    source:
      'cards/overrides/OP06-064.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'swap',
      label:
        'DON!! −1, trash this Character: if your Leader has the {GERMA 66} type, play up to 1 [Vinsmoke Niji] with a cost of 5 from your hand or trash',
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
                          name: 'Vinsmoke Niji',
                        },
                        {
                          cost: {
                            eq: 5,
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
    'reading: the "If your Leader has the {GERMA 66} type" is after the colon, an effect condition: DON!! −1 and the trash of this Character are paid even with another Leader, and nothing is played; the new card comes from the hand or the trash (this Character just trashed included only by name and cost, so a cost-3 Niji is not a candidate)',
  ],
};
