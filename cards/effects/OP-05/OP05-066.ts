import type { CardScript } from '../../src/dsl.ts';

/** OP05-066 Jinbe. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_066: CardScript = {
  cardId: 'OP05-066',
  textHash: '1c77349fa0bc5b',
  verified: {
    source: 'cards/overrides/OP05-066.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'power',
      label:
        "[Opponent's Turn] If you have 10 DON!! cards on your field, this Character gains +1000 power",
      kind: 'permanent',
      conditions: [{ opponentsTurn: true }, { cmp: [{ donOnField: 'you' }, '>=', 10] }],
      apply: [{ power: { target: { from: 'self', owner: 'you' }, amount: 1000 } }],
    },
  ],
};
