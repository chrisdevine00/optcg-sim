import type { CardScript } from '../../src/dsl.ts';

/** OP05-014 Pell. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_014: CardScript = {
  cardId: 'OP05-014',
  textHash: '022747834ae18f',
  verified: {
    source: 'cards/overrides/OP05-014.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: "[DON!! x1] Give up to 1 of your opponent's Characters -2000 power this turn",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
