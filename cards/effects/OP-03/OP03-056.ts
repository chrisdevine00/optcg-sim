import type { CardScript } from '../../src/dsl.ts';

/** OP03-056 Sanji's Pilaf. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_056: CardScript = {
  cardId: 'OP03-056',
  textHash: '00cd0c41b79cb3',
  verified: {
    source:
      'cards/overrides/OP03-056.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label: 'Draw 2 cards',
      kind: 'activate',
      when: 'main',
      effect: [{ do: { draw: 2 } }],
    },
    {
      id: 'trigger',
      label: "Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [{ do: { activate: { ability: 'main', of: 'self' } } }],
    },
  ],
};
