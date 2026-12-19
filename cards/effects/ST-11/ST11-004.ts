import type { CardScript } from '../../src/dsl.ts';

/** ST11-004 New Genesis. Scripted from the verified text in cards/data (ST-10-14 group 1). */
export const ST11_004: CardScript = {
  cardId: 'ST11-004',
  textHash: '1a08ee6af8bca1',
  verified: {
    source: 'cards/overrides/ST11-004.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'If your Leader is [Uta]: look at 3, add up to 1 {FILM} other than [New Genesis], rest at the bottom, set up to 1 DON!! as active',
      kind: 'activate',
      when: 'main',
      effect: [
        {
          if: {
            leader: {
              name: 'Uta',
            },
          },
          then: [
            {
              do: {
                lookAtTop: {
                  n: 3,
                  take: [
                    {
                      pick: {
                        upTo: 1,
                      },
                      filter: {
                        all: [
                          {
                            type: 'FILM',
                          },
                          {
                            not: {
                              name: 'New Genesis',
                            },
                          },
                        ],
                      },
                      reveal: true,
                      to: 'hand',
                    },
                  ],
                  rest: 'bottomAnyOrder',
                },
              },
            },
            {
              do: {
                setActive: {
                  from: 'donCostArea',
                  owner: 'you',
                  pick: {
                    upTo: 1,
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
    'QA-ST11 Q2: the DON!! is set active even when no card was added',
    'R6: the DON!! part is inside the Leader condition',
  ],
};
