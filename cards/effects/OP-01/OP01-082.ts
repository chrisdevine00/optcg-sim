import type { CardScript } from '../../src/dsl.ts';

/** OP01-082 Monet. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g4.md). */
export const OP01_082: CardScript = {
  cardId: 'OP01-082',
  textHash: '0f1a2c81d06f73',
  verified: {
    source: 'cards/overrides/OP01-082.json (Limitless OP-01 text page and card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'trigger',
      label: '[Trigger] Play this card',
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
