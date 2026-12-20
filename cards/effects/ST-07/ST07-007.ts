import type { CardScript } from '../../src/dsl.ts';

/** ST07-007 Charlotte Brulee. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g4.md). */
export const ST07_007: CardScript = {
  cardId: 'ST07-007',
  textHash: '1bd13956a4001b',
  verified: {
    source:
      'cards/overrides/ST07-007.json (official card list, series 569007, read 2026-12-19; card text in cards/data)',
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
