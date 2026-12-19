import type { CardScript } from '../../src/dsl.ts';

/** OP03-060 Kalifa. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_060: CardScript = {
  cardId: 'OP03-060',
  textHash: '117e79a193579b',
  verified: {
    source:
      'cards/overrides/OP03-060.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'attack',
      label: 'DON!! -1: draw 2 cards and trash 1 card from your hand',
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [{ donMinus: 1 }],
      effect: [
        { do: { draw: 2 } },
        { do: { trashFromHand: { from: 'hand', owner: 'you', pick: { exactly: 1 } } } },
      ],
    },
  ],
};
