import type { CardScript } from '../../src/dsl.ts';

/** OP04-113 Rabiyan. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_113: CardScript = {
  cardId: 'OP04-113',
  textHash: '0f1a2c81d06f73',
  verified: {
    source: 'cards/overrides/OP04-113.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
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
