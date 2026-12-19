import type { CardScript } from '../../src/dsl.ts';

/** OP03-120 Tropical Torment. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_120: CardScript = {
  cardId: 'OP03-120',
  textHash: '085cc785408f6e',
  verified: {
    source:
      'cards/overrides/OP03-120.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "If your opponent has 4 or more Life cards, trash up to 1 card from the top of your opponent's Life cards",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          if: {
            cmp: [
              {
                life: 'opponent',
              },
              '>=',
              4,
            ],
          },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'lifeTop',
                    owner: 'opponent',
                    pick: {
                      upTo: 1,
                    },
                  },
                  to: {
                    zone: 'trash',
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
    'reading: the opposing Life card is trashed, not damage (no [Trigger]); the Life count is public',
  ],
};
