import type { CardScript } from '../../src/dsl.ts';

/** OP01-109 Who's.Who. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g5.md). */
export const OP01_109: CardScript = {
  cardId: 'OP01-109',
  textHash: '18fb7a441983cf',
  verified: {
    source:
      'cards/overrides/OP01-109.json (Limitless OP-01 text page, official card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'power',
      label:
        '[DON!! x1] [Your Turn] If you have 8 or more DON!! on your field, this Character gains +1000 power',
      kind: 'permanent',
      conditions: [{ donGiven: 1 }, { yourTurn: true }, { cmp: [{ donOnField: 'you' }, '>=', 8] }],
      apply: [{ power: { target: { from: 'self', owner: 'you' }, amount: 1000 } }],
    },
  ],
  rulings: [
    'QA-OP01 Q89: every DON!! card on the field counts (cost area, given to Leader or Characters, Stage): active, rested or given',
    'the bonus applies on your turn only',
  ],
};
