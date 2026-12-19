import type { CardScript } from '../../src/dsl.ts';

/** OP01-034 Inuarashi. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_034: CardScript = {
  cardId: 'OP01-034',
  textHash: '127216d9df723f',
  verified: {
    source: 'cards/overrides/OP01-034.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: '[DON!! x2][When Attacking] Set up to 1 of your DON!! cards as active',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 2 }],
      effect: [{ do: { setActive: { from: 'donCostArea', owner: 'you', pick: { upTo: 1 } } } }],
    },
  ],
  rulings: [
    'reading (as OP02-029): "up to 1" is asked as a count (0 or 1) when you have a rested DON!! card; with none there is no prompt',
  ],
};
