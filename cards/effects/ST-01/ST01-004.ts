import type { CardScript } from '../../src/dsl.ts';

/** ST01-004 Sanji. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g1.md). */
export const ST01_004: CardScript = {
  cardId: 'ST01-004',
  textHash: '01ffa1862d6048',
  verified: {
    source:
      'cards/overrides/ST01-004.json (official card list cross-check, card text in cards/data)',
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
  rulings: ['QA-ST1-4 Q4: a rested Character cannot attack even with Rush'],
};
