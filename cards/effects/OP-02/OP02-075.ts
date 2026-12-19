import type { CardScript } from '../../src/dsl.ts';

/** OP02-075 Shiki. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g4.md). */
export const OP02_075: CardScript = {
  cardId: 'OP02-075',
  textHash: '0d8e676441d239',
  verified: {
    source:
      'cards/overrides/OP02-075.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'DON!! \u22121: play this card',
      cost: [{ donMinus: 1 }],
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
};
