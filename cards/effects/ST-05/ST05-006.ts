import type { CardScript } from '../../src/dsl.ts';

/** ST05-006 Gild Tesoro. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g3.md). */
export const ST05_006: CardScript = {
  cardId: 'ST05-006',
  textHash: '0ed9eca6c854eb',
  verified: {
    source:
      'cards/overrides/ST05-006.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: 'DON!! -2: draw 2 cards',
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [{ donMinus: 2 }],
      effect: [{ do: { draw: 2 } }],
    },
  ],
};
