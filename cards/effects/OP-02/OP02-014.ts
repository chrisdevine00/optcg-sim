import type { CardScript } from '../../src/dsl.ts';

/** OP02-014 Whitey Bay. Scripted from the verified text in cards/data (OP-02 group 1). */
export const OP02_014: CardScript = {
  cardId: 'OP02-014',
  textHash: '173e04e71e5b4c',
  verified: {
    source: 'cards/overrides/OP02-014.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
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
  rulings: ['QA-OP02 Q11: it can attack rested and active Characters while it has a DON!! card'],
};
