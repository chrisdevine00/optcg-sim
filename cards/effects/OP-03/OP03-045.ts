import type { CardScript } from '../../src/dsl.ts';

/** OP03-045 Carne. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_045: CardScript = {
  cardId: 'OP03-045',
  textHash: '1adef2f569f004',
  verified: {
    source:
      'cards/overrides/OP03-045.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'power',
      label:
        "[Opponent's Turn] With 20 or less cards in your deck, this Character gains +3000 power",
      kind: 'permanent',
      conditions: [{ opponentsTurn: true }, { cmp: [{ deck: 'you' }, '<=', 20] }],
      apply: [{ power: { target: { from: 'self', owner: 'you' }, amount: 3000 } }],
    },
  ],
};
