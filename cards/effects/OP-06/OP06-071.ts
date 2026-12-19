import type { CardScript } from '../../src/dsl.ts';

/** OP06-071 Gild Tesoro. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_071: CardScript = {
  cardId: 'OP06-071',
  textHash: '1b7690d0fd8423',
  verified: {
    source:
      'cards/overrides/OP06-071.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'DON!! −1: if your Leader has the {FILM} type, add up to 2 {FILM} Characters with a cost of 4 or less from your trash to your hand',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          donMinus: 1,
        },
      ],
      effect: [
        {
          if: {
            leader: {
              type: 'FILM',
            },
          },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'trash',
                    owner: 'you',
                    filter: {
                      all: [
                        {
                          category: ['Character'],
                        },
                        {
                          type: 'FILM',
                        },
                        {
                          cost: {
                            lte: 4,
                          },
                        },
                      ],
                    },
                    pick: {
                      upTo: 2,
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
    'reading: the Leader check is after the colon, an effect condition: DON!! −1 is paid with another Leader and nothing is added',
  ],
};
