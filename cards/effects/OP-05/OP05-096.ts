import type { CardScript } from '../../src/dsl.ts';

/** OP05-096 I Bid 500 Million!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_096: CardScript = {
  cardId: 'OP05-096',
  textHash: '00c19e1a7d4a40',
  verified: {
    source: 'cards/overrides/OP05-096.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'Choose one: K.O., return to hand, or place at top or bottom of Life face-up (then, if you have a {Celestial Dragons} Character, draw 1) an opposing Character cost 1 or less',
      kind: 'activate',
      when: 'main',
      effect: [
        {
          chooseOne: [
            [
              {
                do: {
                  ko: {
                    from: 'characters',
                    owner: 'opponent',
                    filter: {
                      cost: {
                        lte: 1,
                      },
                    },
                    pick: {
                      upTo: 1,
                    },
                  },
                },
              },
            ],
            [
              {
                do: {
                  move: {
                    what: {
                      from: 'characters',
                      owner: 'opponent',
                      filter: {
                        cost: {
                          lte: 1,
                        },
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
            [
              {
                do: {
                  move: {
                    what: {
                      from: 'characters',
                      owner: 'opponent',
                      filter: {
                        cost: {
                          lte: 1,
                        },
                      },
                      pick: {
                        upTo: 1,
                      },
                    },
                    to: {
                      zone: 'life',
                      position: 'topOrBottom',
                      faceUp: true,
                    },
                  },
                },
              },
              // "Then, if you have a [Celestial Dragons] type Character, draw 1 card." closes the
              // third bullet, as QA-OP06 Q61 quotes OP06-116's last bullet with its trailing "Then"
              // (OP-05 wave; reading, OPEN-QUESTIONS).
              {
                if: {
                  exists: {
                    from: 'characters',
                    owner: 'you',
                    filter: { type: 'Celestial Dragons' },
                  },
                },
                then: [{ do: { draw: 1 } }],
              },
            ],
          ],
          labels: [
            "K.O. up to 1 of your opponent's Characters with a cost of 1 or less.",
            "Return up to 1 of your opponent's Characters with a cost of 1 or less to the owner's hand.",
            "Place up to 1 of your opponent's Characters with a cost of 1 or less at the top or bottom of their Life cards face-up. Then, if you have a [Celestial Dragons] type Character, draw 1 card.",
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: "K.O. up to 1 opposing Character cost 6 or less, or return it to the owner's hand",
      kind: 'trigger',
      effect: [
        {
          do: {
            select: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 6,
                },
              },
              pick: {
                upTo: 1,
              },
              bind: 'target',
            },
          },
        },
        {
          if: {
            exists: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                ref: 'target',
              },
            },
          },
          then: [
            {
              chooseOne: [
                [
                  {
                    do: {
                      ko: {
                        from: 'characters',
                        owner: 'opponent',
                        filter: {
                          ref: 'target',
                        },
                      },
                    },
                  },
                ],
                [
                  {
                    do: {
                      move: {
                        what: {
                          from: 'characters',
                          owner: 'opponent',
                          filter: {
                            ref: 'target',
                          },
                        },
                        to: {
                          zone: 'hand',
                        },
                      },
                    },
                  },
                ],
              ],
              labels: ['K.O. it.', "Return it to the owner's hand."],
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading (OP-05 wave, settles independent g4): the "Then, ... draw 1" closes the third bullet only, as QA-OP06 Q61 quotes OP06-116\'s last bullet with the "Then" printed on its own line; within that mode it follows even when nothing was placed',
  ],
};
