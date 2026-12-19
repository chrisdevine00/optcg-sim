import type { CardScript } from '../../src/dsl.ts';

/** ST02-008 Scratchmen Apoo. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g1.md). */
export const ST02_008: CardScript = {
  cardId: 'ST02-008',
  textHash: '1e36efde45d32d',
  verified: {
    source:
      'cards/overrides/ST02-008.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: "[DON!! x1] [When Attacking] Rest up to 1 of your opponent's DON!! cards",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      effect: [{ do: { rest: { from: 'donCostArea', owner: 'opponent', pick: { upTo: 1 } } } }],
    },
  ],
  rulings: ['QA-ST1-4 Q22, Q23: active DON!! in the opponent cost area only (as OP04-021)'],
};
