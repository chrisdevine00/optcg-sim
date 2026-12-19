import type { CardScript } from '../../src/dsl.ts';

/** OP06-010. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_010: CardScript = {
  cardId: 'OP06-010',
  textHash: '1c8d9ec9818f9f',
  verified: {
    source: 'cards/overrides/OP06-010.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'blocker',
      label: 'If your Leader has the {FILM} type, gains [Blocker]',
      kind: 'permanent',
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
      conditions: [
        {
          leader: {
            type: 'FILM',
          },
        },
      ],
    },
  ],
};
