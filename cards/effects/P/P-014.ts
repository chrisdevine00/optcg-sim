import type { CardScript } from '../../src/dsl.ts';

/** P-014 Koby. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const P_014: CardScript = {
  cardId: 'P-014',
  textHash: '1bd13956a4001b',
  verified: {
    source:
      'cards/overrides/P-014.json (official card list, series 569901, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'Play this card',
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
};
