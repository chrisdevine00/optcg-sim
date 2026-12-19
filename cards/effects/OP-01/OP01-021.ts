import type { CardScript } from '../../src/dsl.ts';

/** OP01-021 Franky. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_021: CardScript = {
  cardId: 'OP01-021',
  textHash: '173e04e71e5b4c',
  verified: {
    source: 'cards/overrides/OP01-021.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'attack-active',
      label: "[DON!! x1] This Character can also attack your opponent's active Characters",
      kind: 'permanent',
      conditions: [{ donGiven: 1 }],
      apply: [{ canAttackActive: { target: { from: 'self', owner: 'you' } } }],
    },
  ],
  rulings: ['QA-OP01 Q16: it is not [Rush]: it cannot attack the turn it is played'],
};
