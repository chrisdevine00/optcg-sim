import type { CardScript } from '../../src/dsl.ts';

/** ST09-001 Yamato. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g5.md). */
export const ST09_001: CardScript = {
  cardId: 'ST09-001',
  textHash: '1494939c2bf6ae',
  verified: {
    source:
      'cards/overrides/ST09-001.json (official card list and Limitless, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'opp-turn-power',
      label:
        "[DON!! x1] [Opponent's Turn] If you have 2 or less Life cards, this Leader gains +1000 power",
      kind: 'permanent',
      conditions: [{ donGiven: 1 }, { opponentsTurn: true }, { cmp: [{ life: 'you' }, '<=', 2] }],
      apply: [{ power: { target: { from: 'self', owner: 'you' }, amount: 1000 } }],
    },
  ],
  rulings: [
    'QA-ST09 Q1: the power is re-read after the first damage of a Double Attack; the second damage is still processed',
  ],
};
