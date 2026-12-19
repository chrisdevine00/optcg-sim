import type { CardScript } from '../../src/dsl.ts';

/** OP06-113 Raki. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_113: CardScript = {
  cardId: 'OP06-113',
  textHash: '0af494e911f217',
  verified: {
    source: 'cards/overrides/OP06-113.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'blocker',
      label: 'If you have another {Shandian Warrior} Character, gains [Blocker]',
      kind: 'permanent',
      conditions: [
        {
          exists: {
            from: 'characters',
            owner: 'you',
            filter: {
              all: [
                {
                  type: 'Shandian Warrior',
                },
                {
                  not: {
                    name: 'Raki',
                  },
                },
              ],
            },
          },
        },
      ],
      apply: [
        {
          grant: {
            target: {
              from: 'self',
              owner: 'you',
            },
            keyword: 'Blocker',
          },
        },
      ],
    },
  ],
};
