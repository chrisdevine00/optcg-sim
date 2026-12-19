import type { CardScript } from '../../src/dsl.ts';

/** OP06-086 Gecko Moria. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_086: CardScript = {
  cardId: 'OP06-086',
  textHash: '0083fc247a561b',
  verified: {
    source:
      'cards/overrides/OP06-086.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Choose up to 1 Character with a cost of 4 or less and up to 1 with a cost of 2 or less from your trash: play 1 and play the other rested',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            select: {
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
                upTo: 1,
              },
              bind: 'a',
            },
          },
        },
        {
          do: {
            select: {
              from: 'trash',
              owner: 'you',
              filter: {
                all: [
                  {
                    category: ['Character'],
                  },
                  {
                    cost: {
                      lte: 2,
                    },
                  },
                  {
                    not: {
                      ref: 'a',
                    },
                  },
                ],
              },
              pick: {
                upTo: 1,
              },
              bind: 'b',
            },
          },
        },
        {
          if: {
            all: [
              {
                cmp: [
                  {
                    refCount: 'a',
                  },
                  '>=',
                  1,
                ],
              },
              {
                cmp: [
                  {
                    refCount: 'b',
                  },
                  '>=',
                  1,
                ],
              },
            ],
          },
          then: [
            {
              chooseOne: [
                [
                  {
                    do: {
                      play: {
                        what: {
                          from: 'trash',
                          owner: 'you',
                          filter: {
                            ref: 'a',
                          },
                        },
                      },
                    },
                  },
                  {
                    do: {
                      play: {
                        what: {
                          from: 'trash',
                          owner: 'you',
                          filter: {
                            ref: 'b',
                          },
                        },
                        rested: true,
                      },
                    },
                  },
                ],
                [
                  {
                    do: {
                      play: {
                        what: {
                          from: 'trash',
                          owner: 'you',
                          filter: {
                            ref: 'b',
                          },
                        },
                      },
                    },
                  },
                  {
                    do: {
                      play: {
                        what: {
                          from: 'trash',
                          owner: 'you',
                          filter: {
                            ref: 'a',
                          },
                        },
                        rested: true,
                      },
                    },
                  },
                ],
              ],
              labels: [
                'Play the cost-4-or-less card active and the other rested',
                'Play the cost-2-or-less card active and the other rested',
              ],
            },
          ],
          else: [
            {
              do: {
                play: {
                  what: {
                    from: 'trash',
                    owner: 'you',
                    filter: {
                      ref: 'a',
                    },
                  },
                },
              },
            },
            {
              do: {
                play: {
                  what: {
                    from: 'trash',
                    owner: 'you',
                    filter: {
                      ref: 'b',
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
    'reading R11 (audit): the player chooses which of the two is played active; with only one chosen it is played active (QA-OP06 Q44); the two [On Play]s are ordered by their player (Q57); a card trashed by the 5-Character rule before its [On Play] resolves does not resolve it (Q58)',
  ],
};
