import type { CardScript } from '../../src/dsl.ts';

/** OP06-066 Vinsmoke Yonji. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_066: CardScript = {
  cardId: 'OP06-066',
  textHash: '1814f4cc6cd5d2',
  verified: {
    source:
      'cards/overrides/OP06-066.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'swap',
      label:
        'DON!! −1, trash this Character: if your Leader has the {GERMA 66} type, play up to 1 [Vinsmoke Yonji] with a cost of 4 from your hand or trash',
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
                          name: 'Vinsmoke Yonji',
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
  rulings: ['as OP06-064: the Leader condition is an effect condition after the colon'],
};
