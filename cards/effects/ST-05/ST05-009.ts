import type { CardScript } from '../../src/dsl.ts';

/** ST05-009 Scarlet. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g3.md). */
export const ST05_009: CardScript = {
  cardId: 'ST05-009',
  textHash: '0f1a2c81d06f73',
  verified: {
    source:
      'cards/overrides/ST05-009.json (official card list cross-check, card text in cards/data)',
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
