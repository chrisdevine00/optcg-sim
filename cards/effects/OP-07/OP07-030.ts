import type { CardScript } from '../../src/dsl.ts';

/** OP07-030 Pappag. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_030: CardScript = {
  cardId: 'OP07-030',
  textHash: '11e14a3a181869',
  verified: {
    source: 'cards/overrides/OP07-030.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'blocker',
      label: 'If you have a [Camie] Character, this Character gains [Blocker]',
      kind: 'permanent',
      conditions: [
        {
          exists: {
            from: 'characters',
            owner: 'you',
            filter: {
              name: 'Camie',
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
