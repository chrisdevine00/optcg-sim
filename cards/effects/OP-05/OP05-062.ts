import type { CardScript } from '../../src/dsl.ts';

/** OP05-062 O-Nami. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_062: CardScript = {
  cardId: 'OP05-062',
  textHash: '19f8e912223f11',
  verified: {
    source: 'cards/overrides/OP05-062.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'blocker',
      label: 'If you have 10 DON!! cards on your field, this Character gains [Blocker]',
      kind: 'permanent',
      conditions: [{ cmp: [{ donOnField: 'you' }, '>=', 10] }],
      apply: [{ grant: { target: { from: 'self', owner: 'you' }, keyword: 'Blocker' } }],
    },
  ],
  rulings: [
    'QA-OP05 Q25: the condition is read when [Blocker] is activated; once DON!! drops below 10 the Blocker is gone',
    'QA-OP05 Q26: O-Nami is not treated as named Nami (no name clause is scripted)',
  ],
};
