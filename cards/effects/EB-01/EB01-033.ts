import type { CardScript } from '../../src/dsl.ts';

/** EB01-033 Blueno. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_033: CardScript = {
  cardId: 'EB01-033',
  textHash: '089473d431da90',
  verified: {
    source: 'cards/overrides/EB01-033.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'DON!! -1: if your Leader has the {Water Seven} type, play up to 1 {Water Seven} Character with cost 5 other than [Blueno] from your hand or trash',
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
                play: {
                  what: {
                    from: ['hand', 'trash'],
                    owner: 'you',
                    filter: {
                      all: [
                        {
                          category: ['Character'],
                        },
                        {
                          type: 'Water Seven',
                        },
                        {
                          cost: {
                            eq: 5,
                          },
                        },
                        {
                          not: {
                            name: 'Blueno',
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
};
