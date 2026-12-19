import type { CardScript } from '../../src/dsl.ts';

/** OP07-104 Nico Robin. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_104: CardScript = {
  cardId: 'OP07-104',
  textHash: '0cd067968b42da',
  verified: {
    source: 'cards/overrides/OP07-104.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'trigger',
      label: 'If your Leader has the {Egghead} type, draw 2 cards',
      kind: 'trigger',
      effect: [{ if: { leader: { type: 'Egghead' } }, then: [{ do: { draw: 2 } }] }],
    },
  ],
};
