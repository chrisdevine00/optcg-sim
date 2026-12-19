import type { CardScript } from '../../src/dsl.ts';

/** OP07-021 Urouge. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_021: CardScript = {
  cardId: 'OP07-021',
  textHash: '084f556437a640',
  verified: {
    source: 'cards/overrides/OP07-021.json (card text in cards/data)',
    date: '2026-11-24',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'end-of-turn',
      label: 'Set up to 1 of your DON!! cards as active',
      kind: 'auto',
      when: ['endOfYourTurn'],
      effect: [{ do: { setActive: { from: 'donCostArea', owner: 'you', pick: { upTo: 1 } } } }],
    },
  ],
};
