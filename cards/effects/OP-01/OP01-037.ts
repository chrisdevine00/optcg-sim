import type { CardScript } from '../../src/dsl.ts';

/** OP01-037 Kawamatsu. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_037: CardScript = {
  cardId: 'OP01-037',
  textHash: '0f1a2c81d06f73',
  verified: {
    source: 'cards/overrides/OP01-037.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'trigger',
      label: '[Trigger] Play this card',
      kind: 'trigger',
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
};
