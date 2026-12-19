import type { CardScript } from '../../src/dsl.ts';

/** OP05-070 Fra-Nosuke. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_070: CardScript = {
  cardId: 'OP05-070',
  textHash: '08e1c175f527e0',
  verified: {
    source: 'cards/overrides/OP05-070.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'rush',
      label: '[DON!! x1] If you have 8 or more DON!!, this Character gains [Rush]',
      kind: 'permanent',
      conditions: [{ donGiven: 1 }, { cmp: [{ donOnField: 'you' }, '>=', 8] }],
      apply: [{ grant: { target: { from: 'self', owner: 'you' }, keyword: 'Rush' } }],
    },
  ],
};
