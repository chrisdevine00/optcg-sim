import type { CardScript } from '../../src/dsl.ts';

/** OP03-094 Air Door. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g4.md). */
export const OP03_094: CardScript = {
  cardId: 'OP03-094',
  textHash: '1f368a45b427e6',
  verified: {
    source: 'cards/overrides/OP03-094.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        '[Main] If your Leader\'s type includes "CP", look at 5 cards from the top of your deck; play up to 1 Character card with a type including "CP" and a cost of 5 or less. Then, trash the rest',
      kind: 'activate',
      when: 'main',
      effect: [
        {
          if: {
            leader: {
              typeIncludes: 'CP',
            },
          },
          then: [
            {
              do: {
                lookAtTop: {
                  n: 5,
                  take: [
                    {
                      pick: {
                        upTo: 1,
                      },
                      filter: {
                        all: [
                          {
                            category: ['Character'],
                          },
                          {
                            typeIncludes: 'CP',
                          },
                          {
                            cost: {
                              lte: 5,
                            },
                          },
                        ],
                      },
                      to: 'play',
                    },
                  ],
                  rest: 'trash',
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: '[Trigger] Play up to 1 black Character card with a cost of 3 or less from your trash',
      kind: 'trigger',
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'trash',
                owner: 'you',
                filter: {
                  all: [
                    {
                      category: ['Character'],
                    },
                    {
                      color: 'Black',
                    },
                    {
                      cost: {
                        lte: 3,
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
  rulings: [
    'QA-OP03 Q38: the [On Play] of the Character played from the deck waits until the rest are trashed; the take is resolved first, then the trash, then the pending effects',
    'reading: the Leader check is an effect condition (no cost colon); the search may play nothing and the rest are trashed; the Character is played active',
    '[Trigger]: black Character with a cost of 3 or less from the trash, no type needed',
  ],
};
