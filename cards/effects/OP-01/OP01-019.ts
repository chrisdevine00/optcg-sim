import type { CardScript } from '../../src/dsl.ts';

/** OP01-019 Bartolomeo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_019: CardScript = {
  cardId: 'OP01-019',
  textHash: '1c1d41aa3179a3',
  verified: {
    source: 'cards/overrides/OP01-019.json (Limitless OP-01 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'opp-turn',
      label: "[DON!! x2][Opponent's Turn] This Character gains +3000 power",
      kind: 'permanent',
      conditions: [{ donGiven: 2 }, { opponentsTurn: true }],
      apply: [{ power: { target: { from: 'self', owner: 'you' }, amount: 3000 } }],
    },
  ],
};
