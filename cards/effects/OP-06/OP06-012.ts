import type { CardScript } from '../../src/dsl.ts';

/** OP06-012. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_012: CardScript = {
  cardId: 'OP06-012',
  textHash: '1ed776290e3df4',
  verified: {
    source: 'cards/overrides/OP06-012.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'guard',
      label:
        "If your opponent has a Leader or Character with a base power of 6000 or more, cannot be K.O.'d in battle",
      kind: 'permanent',
      apply: [
        {
          restrict: {
            target: {
              from: 'self',
              owner: 'you',
            },
            what: {
              cannotBeKOd: {
                cause: 'battle',
              },
            },
          },
        },
      ],
      conditions: [
        {
          exists: {
            from: ['leader', 'characters'],
            owner: 'opponent',
            filter: {
              basePower: {
                gte: 6000,
              },
            },
          },
        },
      ],
    },
  ],
};
