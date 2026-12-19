import type { CardScript } from '../../src/dsl.ts';

/** OP01-091 King. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_091: CardScript = {
  cardId: 'OP01-091',
  textHash: '064f668e1ea62b',
  verified: {
    source: 'cards/overrides/OP01-091.json (Limitless OP-01 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'aura',
      label:
        "[Your Turn] With 10 DON!! on your field, all your opponent's Characters get -1000 power",
      kind: 'permanent',
      conditions: [{ yourTurn: true }, { cmp: [{ donOnField: 'you' }, '>=', 10] }],
      apply: [{ power: { target: { from: 'characters', owner: 'opponent' }, amount: -1000 } }],
    },
  ],
  rulings: ['QA-OP01 Q74: the DON!! on your field counts given DON!! too'],
};
