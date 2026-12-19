import type { CardScript } from '../../src/dsl.ts';

/** OP01-104 Speed. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g5.md). */
export const OP01_104: CardScript = {
  cardId: 'OP01-104',
  textHash: '0f1a2c81d06f73',
  verified: {
    source:
      'cards/overrides/OP01-104.json (Limitless OP-01 text page, official card list, card text in cards/data)',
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
