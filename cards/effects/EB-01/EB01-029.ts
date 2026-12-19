import type { CardScript } from '../../src/dsl.ts';

/** EB01-029 Sorry. I'm a Goner.. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_029: CardScript = {
  cardId: 'EB01-029',
  textHash: '176ae50992e7a3',
  verified: {
    source: 'cards/overrides/EB01-029.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Reveal the top card; if its cost is 4 or more, return up to 1 of your Characters to the hand, then place the revealed card at the bottom',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            reveal: {
              from: 'deckTop',
              n: 1,
              bind: 'revealed',
            },
          },
        },
        {
          if: {
            ref: 'revealed',
            matches: {
              cost: {
                gte: 4,
              },
            },
          },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'you',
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
            {
              do: {
                lookAtTop: {
                  n: 1,
                  take: [],
                  rest: 'bottomAnyOrder',
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: "Return up to 1 Character with a cost of 8 or less to the owner's hand",
      kind: 'trigger',
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: {
                  cost: {
                    lte: 8,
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
    },
  ],
  rulings: [
    'reading: the revealed card is still the deck top (public), so the bottom placement is a one-card lookAtTop that takes nothing and rests it at the bottom',
    'QA-EB01 EB01-029: with cost 3 or less the revealed card stays on top (the placement is inside the condition)',
  ],
};
