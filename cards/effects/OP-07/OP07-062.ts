import type { CardScript } from '../../src/dsl.ts';

/** OP07-062 Vinsmoke Reiju. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_062: CardScript = {
  cardId: 'OP07-062',
  textHash: '1565dd468c850b',
  verified: {
    source: 'cards/overrides/OP07-062.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        "If your DON!! on the field are equal or fewer than your opponent's, return up to 1 of your {The Vinsmoke Family} Characters with a cost of 1 to the hand",
      effect: [
        {
          if: {
            cmp: [
              {
                donOnField: 'you',
              },
              '<=',
              {
                donOnField: 'opponent',
              },
            ],
          },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'you',
                    filter: {
                      all: [
                        {
                          type: 'The Vinsmoke Family',
                        },
                        {
                          cost: {
                            eq: 1,
                          },
                        },
                      ],
                    },
                    pick: {
                      upTo: 1,
                    },
                  },
                  to: {
                    zone: 'hand',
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
    'reading (audit R13): "DON!! cards on your field" counts the cost area and given DON!! (donOnField); this card itself may be returned (it is a cost 1 Vinsmoke)',
  ],
};
