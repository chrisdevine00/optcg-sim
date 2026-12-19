import type { CardScript } from '../../src/dsl.ts';

/** ST01-013 Roronoa Zoro. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g1.md). */
export const ST01_013: CardScript = {
  cardId: 'ST01-013',
  textHash: '1ffcd5632005f9',
  verified: {
    source:
      'cards/overrides/ST01-013.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'boost',
      label: '[DON!! x1] This Character gains +1000 power',
      kind: 'permanent',
      conditions: [{ donGiven: 1 }],
      apply: [{ power: { target: { from: 'self', owner: 'you' }, amount: 1000 } }],
    },
  ],
  rulings: ['QA-ST1-4 Q10: applies on both turns while a DON!! is given'],
};
