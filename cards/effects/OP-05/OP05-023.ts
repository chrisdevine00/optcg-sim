import type { CardScript } from '../../src/dsl.ts';

/** OP05-023 Vergo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_023: CardScript = {
  cardId: 'OP05-023',
  textHash: '010a80b09ca8a5',
  verified: {
    source: 'cards/overrides/OP05-023.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "[DON!! x1] K.O. up to 1 of your opponent's rested Characters with a cost of 3 or less",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { all: [{ state: 'rested' }, { cost: { lte: 3 } }] },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
