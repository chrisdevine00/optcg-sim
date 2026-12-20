import type { CardScript } from '../../src/dsl.ts';

/** ST02-013 Eustass"Captain"Kid. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g1.md). */
export const ST02_013: CardScript = {
  cardId: 'ST02-013',
  textHash: '14e9ba22e3ce01',
  verified: {
    source:
      'cards/overrides/ST02-013.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'end-of-turn',
      label: '[DON!! x1] [End of Your Turn] Set this Character as active',
      kind: 'auto',
      when: ['endOfYourTurn'],
      conditions: [{ donGiven: 1 }],
      effect: [{ do: { setActive: { from: 'self', owner: 'you' } } }],
    },
  ],
  rulings: ['QA-ST1-4 Q31: mandatory'],
};
