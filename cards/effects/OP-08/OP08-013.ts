import type { CardScript } from '../../src/dsl.ts';

/** OP08-013 Robson. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_013: CardScript = {
  cardId: 'OP08-013',
  textHash: '01ffa1862d6048',
  verified: {
    source: 'cards/overrides/OP08-013.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'rush',
      label: '[DON!! x2] This Character gains [Rush]',
      kind: 'permanent',
      conditions: [{ donGiven: 2 }],
      apply: [{ grant: { target: { from: 'self', owner: 'you' }, keyword: 'Rush' } }],
    },
  ],
};
