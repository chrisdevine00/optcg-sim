import type { CardScript } from '../../src/dsl.ts';

/** OP04-019. Scripted from the verified text in cards/data (docs/research/OP-04-scripting-g1.md). */
export const OP04_019: CardScript = {
  cardId: 'OP04-019',
  textHash: '12a9f334355f84',
  verified: {
    source: 'cards/overrides/OP04-019.json (official OP-04 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'end-of-turn',
      label: '[End of Your Turn] Set up to 2 of your DON!! cards as active',
      kind: 'auto',
      when: ['endOfYourTurn'],
      effect: [{ do: { setActive: { from: 'donCostArea', owner: 'you', pick: { upTo: 2 } } } }],
    },
  ],
  rulings: [
    'QA-OP04 Q12: only DON!! in the cost area is set (a DON!! given to a Character is not)',
  ],
};
