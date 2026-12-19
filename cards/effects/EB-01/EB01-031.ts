import type { CardScript } from '../../src/dsl.ts';

/** EB01-031 Kalifa. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_031: CardScript = {
  cardId: 'EB01-031',
  textHash: '043f9a1e106151',
  verified: {
    source: 'cards/overrides/EB01-031.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'DON!! -1: if your Leader has the {Water Seven} type, add up to 2 Characters with cost 4 or less from your trash to your hand',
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
              type: 'Water Seven',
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
};
