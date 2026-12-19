import type { CardScript } from '../../src/dsl.ts';

/** P-057 Fleeting Lullaby. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_057: CardScript = {
  cardId: 'P-057',
  textHash: '17d7b4e19533e4',
  verified: {
    source: 'cards/overrides/P-057.json (card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        "If your Leader is [Uta], up to 2 of your opponent's rested Characters with a cost of 4 or less will not become active in their next Refresh Phase",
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
                skipRefresh: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: {
                    all: [
                      {
                        state: 'rested',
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
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: "Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [
        {
          do: {
            activate: {
              ability: 'main',
              of: 'self',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-PROMO Q27: a chosen Character that becomes active again before the Refresh Phase is not rested by this card',
    'reading: the chosen Characters must be rested and cost 4 or less when it resolves; the [Trigger] runs the [Main], so it checks the Leader too',
  ],
};
