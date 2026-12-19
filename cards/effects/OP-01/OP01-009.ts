import type { CardScript } from '../../src/dsl.ts';

/** OP01-009 Carrot. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_009: CardScript = {
  cardId: 'OP01-009',
  textHash: '0f1a2c81d06f73',
  verified: {
    source: 'cards/overrides/OP01-009.json (Limitless OP-01 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'trigger',
      label: 'Play this card',
      kind: 'trigger',
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
};
