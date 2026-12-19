import type { CardScript } from '../../src/dsl.ts';

/** OP05-031 Buffalo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_031: CardScript = {
  cardId: 'OP05-031',
  textHash: '1fe375d4097082',
  verified: {
    source: 'cards/overrides/OP05-031.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        'Once per turn, if you have 2 or more rested Characters, set up to 1 of your rested cost-1 Characters as active',
      kind: 'auto',
      when: ['whenAttacking'],
      oncePerTurn: true,
      effect: [
        {
          if: {
            cmp: [
              {
                count: {
                  from: 'characters',
                  owner: 'you',
                  filter: {
                    state: 'rested',
                  },
                },
              },
              '>=',
              2,
            ],
          },
          then: [
            {
              do: {
                setActive: {
                  from: 'characters',
                  owner: 'you',
                  filter: {
                    all: [
                      {
                        state: 'rested',
                      },
                      {
                        cost: {
                          eq: 1,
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
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP05 Q16: the attacking Character (rested by attacking) counts toward the 2 rested Characters',
  ],
};
