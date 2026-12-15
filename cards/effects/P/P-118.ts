import type { CardScript } from '../../src/dsl.ts';

/** P-118 Lilith. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_118: CardScript = {
  cardId: 'P-118',
  textHash: '1a65f63dab2d26',
  verified: {
    source: 'cards/overrides/P-118.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'If your Leader has the {Egghead} type, play up to 1 {Egghead} Character or Character with a [Trigger], with a cost of 5 or less, from your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            leader: {
              type: 'Egghead',
            },
          },
          then: [
            {
              do: {
                play: {
                  what: {
                    from: 'hand',
                    owner: 'you',
                    filter: {
                      all: [
                        {
                          category: ['Character'],
                        },
                        {
                          any: [
                            {
                              type: 'Egghead',
                            },
                            {
                              hasTrigger: true,
                            },
                          ],
                        },
                        {
                          cost: {
                            lte: 5,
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
  rulings: ['reading: "with a cost of 5 or less" (after the comma) limits both kinds of card'],
};
