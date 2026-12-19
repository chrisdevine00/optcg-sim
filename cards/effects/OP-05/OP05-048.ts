import type { CardScript } from '../../src/dsl.ts';

/** OP05-048 Bastille. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_048: CardScript = {
  cardId: 'OP05-048',
  textHash: '1eb41f95a764f5',
  verified: {
    source: 'cards/overrides/OP05-048.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "[DON!! x1] Place up to 1 Character with a cost of 2 or less at the bottom of its owner's deck",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: {
                  cost: {
                    lte: 2,
                  },
                },
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'deck',
                position: 'bottom',
              },
            },
          },
        },
      ],
    },
  ],
};
