import type { CardScript } from '../../src/dsl.ts';

/** OP05-001 Sabo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_001: CardScript = {
  cardId: 'OP05-001',
  textHash: '1c1981dfdd70c1',
  verified: {
    source:
      'cards/overrides/OP05-001.json (Limitless page, cross-checked; official list read 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'shield',
      label:
        "[DON!! x1][Opponent's Turn][Once Per Turn] If your Character with 5000 power or more would be K.O.'d, you may give that Character -1000 power during this turn instead",
      kind: 'replacement',
      oncePerTurn: true,
      optional: true,
      conditions: [{ donGiven: 1 }, { opponentsTurn: true }],
      replaces: {
        ko: { from: 'characters', owner: 'you', filter: { power: { gte: 5000 } } },
      },
      instead: [
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'you', filter: { ref: 'replaced' } },
              amount: -1000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-OP05 Q47: one K.O. effect over two matching Characters is replaced once: both stay and both get -1000, or both are K.O.'d (OP-05-G1)",
  ],
};
