import type { CardScript } from '../../src/dsl.ts';

/** OP07-008 Mr. Tanaka. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_008: CardScript = {
  cardId: 'OP07-008',
  textHash: '1bd13956a4001b',
  verified: {
    source: 'cards/overrides/OP07-008.json (card text in cards/data)',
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
};
