import type { CardScript } from '../../src/dsl.ts';

/** OP02-104 Sentomaru. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g5.md). */
export const OP02_104: CardScript = {
  cardId: 'OP02-104',
  textHash: '0f1a2c81d06f73',
  verified: {
    source:
      'cards/overrides/OP02-104.json (official OP-02 card list and Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-19',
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
