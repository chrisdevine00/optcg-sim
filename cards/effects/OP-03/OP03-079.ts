import type { CardScript } from '../../src/dsl.ts';

/** OP03-079 Vergo. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g4.md). */
export const OP03_079: CardScript = {
  cardId: 'OP03-079',
  textHash: '1e4b4d9336d502',
  verified: {
    source: 'cards/overrides/OP03-079.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'guard',
      label: "[DON!! x1] This Character cannot be K.O.'d in battle",
      kind: 'permanent',
      conditions: [
        {
          donGiven: 1,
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
  rulings: [
    'reading: [DON!! x1] needs 1 or more DON!! given; the guard stops a K.O. by battle from any attacker, effects can still K.O. it',
  ],
};
