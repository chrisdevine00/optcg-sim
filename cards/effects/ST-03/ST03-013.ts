import type { CardScript } from '../../src/dsl.ts';

/** ST03-013 Boa Hancock. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST03_013: CardScript = {
  cardId: 'ST03-013',
  textHash: '1bd13956a4001b',
  verified: {
    source: 'cards/overrides/ST03-013.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'trigger',
      label: 'Play this card',
      kind: 'trigger',
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'self',
                owner: 'you',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: ['[Blocker] is the keyword on the verified override'],
};
