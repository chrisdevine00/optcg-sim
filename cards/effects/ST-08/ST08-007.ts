import type { CardScript } from '../../src/dsl.ts';

/** ST08-007 Nefeltari Vivi. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g5.md). */
export const ST08_007: CardScript = {
  cardId: 'ST08-007',
  textHash: '1bd13956a4001b',
  verified: {
    source:
      'cards/overrides/ST08-007.json (official card list and Limitless, card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'trigger',
      label: 'Play this card',
      kind: 'trigger',
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
};
