import type { CardScript } from '../../src/dsl.ts';

/** OP01-106 Basil Hawkins. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g5.md). */
export const OP01_106: CardScript = {
  cardId: 'OP01-106',
  textHash: '0f195045bc2ccd',
  verified: {
    source:
      'cards/overrides/OP01-106.json (Limitless OP-01 text page, official card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Add up to 1 DON!! from your DON!! deck and rest it',
      kind: 'auto',
      when: ['onPlay'],
      effect: [{ do: { addDon: [{ n: 1, state: 'rested', upTo: true }] } }],
    },
    {
      id: 'trigger',
      label: 'Play this card',
      kind: 'trigger',
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
};
