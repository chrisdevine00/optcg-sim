import type { CardScript } from '../../src/dsl.ts';

/** P-047 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_047: CardScript = {
  cardId: 'P-047',
  textHash: '1de7608800ee7c',
  verified: {
    source: 'cards/overrides/P-047.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: '[DON!! x1] [When Attacking] Draw 1 card if you have 3 or less cards in your hand',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      effect: [{ if: { cmp: [{ hand: 'you' }, '<=', 3] }, then: [{ do: { draw: 1 } }] }],
    },
  ],
  rulings: [
    'reading: [DON!! x1] needs 1 or more DON!! given to this Leader when the attack is declared; the hand count is read when the effect resolves (an "if" with no colon), so the draw is skipped with 4 or more cards in hand',
  ],
};
