import type { CardScript } from '../../src/dsl.ts';

/** ST09-004 Kaido. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const ST09_004: CardScript = {
  cardId: 'ST09-004',
  textHash: '11b1a5eefa4192',
  verified: {
    source:
      'cards/overrides/ST09-004.json (official card list, series 569009, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'guard',
      kind: 'permanent',
      label:
        "[DON!! x1] If you have 2 or less Life cards, this Character cannot be K.O.'d in battle",
      conditions: [
        {
          donGiven: 1,
        },
        {
          cmp: [
            {
              life: 'you',
            },
            '<=',
            2,
          ],
        },
      ],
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
    },
  ],
  rulings: ['reading: both conditions are live; effects can still K.O. it'],
};
