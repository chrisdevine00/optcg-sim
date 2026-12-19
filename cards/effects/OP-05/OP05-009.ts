import type { CardScript } from '../../src/dsl.ts';

/** OP05-009 Toh-Toh. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_009: CardScript = {
  cardId: 'OP05-009',
  textHash: '1af3215c074dae',
  verified: {
    source: 'cards/overrides/OP05-009.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Draw 1 card if your Leader has 0 power or less',
      kind: 'auto',
      when: ['onPlay'],
      effect: [{ if: { leader: { power: { lte: 0 } } }, then: [{ do: { draw: 1 } }] }],
    },
  ],
  rulings: [
    "Reading: the Leader's current power (given DON!! and buffs count, a lowered Leader at 0 or below qualifies); no printed Leader has 0 power",
  ],
};
