import type { CardScript } from '../../src/dsl.ts';

/** OP03-063 Zambai. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_063: CardScript = {
  cardId: 'OP03-063',
  textHash: '1b1e110c241f9b',
  verified: {
    source:
      'cards/overrides/OP03-063.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label: 'DON!! -1: if your Leader has the {Water Seven} type, draw 1 card',
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ donMinus: 1 }],
      effect: [{ if: { leader: { type: 'Water Seven' } }, then: [{ do: { draw: 1 } }] }],
    },
  ],
};
