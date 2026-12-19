import type { CardScript } from '../../src/dsl.ts';

/** ST02-003 Urouge. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g1.md). */
export const ST02_003: CardScript = {
  cardId: 'ST02-003',
  textHash: '1a55f0474851b1',
  verified: {
    source:
      'cards/overrides/ST02-003.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'boost',
      label: '[DON!! x1] If you have 3 or more Characters, this card gains +2000 power',
      kind: 'permanent',
      conditions: [
        { donGiven: 1 },
        { cmp: [{ count: { from: 'characters', owner: 'you' } }, '>=', 3] },
      ],
      apply: [{ power: { target: { from: 'self', owner: 'you' }, amount: 2000 } }],
    },
  ],
  rulings: ['QA-ST1-4 Q16 to Q18: Urouge counts himself; read continuously; both turns'],
};
