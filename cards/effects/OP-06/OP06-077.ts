import type { CardScript } from '../../src/dsl.ts';

/** OP06-077 Black Bug. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_077: CardScript = {
  cardId: 'OP06-077',
  textHash: '05dd461edc918a',
  verified: {
    source:
      'cards/overrides/OP06-077.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "If you have DON!! equal or fewer than your opponent's, place up to 1 of your opponent's Characters with a cost of 5 or less at the bottom of the owner's deck",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          if: {
            cmp: [
              {
                donOnField: 'you',
              },
              '<=',
              {
                donOnField: 'opponent',
              },
            ],
          },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'opponent',
                    filter: {
                      cost: {
                        lte: 5,
                      },
                    },
                    pick: {
                      upTo: 1,
                    },
                  },
                  to: {
                    zone: 'deck',
                    position: 'bottom',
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
      label:
        "Place up to 1 of your opponent's Characters with a cost of 4 or less at the bottom of the owner's deck",
      kind: 'trigger',
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'opponent',
                filter: {
                  cost: {
                    lte: 4,
                  },
                },
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'deck',
                position: 'bottom',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'the [Trigger] has no DON!! condition and a limit of 4, as printed (checked against Limitless)',
  ],
};
