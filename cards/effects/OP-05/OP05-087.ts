import type { CardScript } from '../../src/dsl.ts';

/** OP05-087 Hakuba. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_087: CardScript = {
  cardId: 'OP05-087',
  textHash: '00f3f1e0477cb0',
  verified: {
    source: 'cards/overrides/OP05-087.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "[DON!! x1] You may K.O. 1 of your Characters other than this Character: give up to 1 of your opponent's Characters -5 cost during this turn",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      cost: [
        {
          ko: { from: 'characters', owner: 'you', filter: { isSelf: false }, pick: { exactly: 1 } },
        },
      ],
      effect: [
        {
          do: {
            cost: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -5,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP05 Q32, Q33: a K.O. that is prevented or replaced is no payment: the cost is not paid and the cost reduction does not happen',
  ],
};
