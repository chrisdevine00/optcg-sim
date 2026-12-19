import type { CardScript } from '../../src/dsl.ts';

/** OP05-007 Sabo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_007: CardScript = {
  cardId: 'OP05-007',
  textHash: '107a6d30471058',
  verified: {
    source: 'cards/overrides/OP05-007.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: "K.O. up to 2 of your opponent's Characters with a total power of 4000 or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              pick: { upTo: 2, totalPower: { lte: 4000 } },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-OP05 Q8 and Q9 (as OP09-018): the total is the chosen Characters' current power, a negative power counts as it is (-2000 + 6000 = 4000); one Character of exactly 4000 is allowed",
  ],
};
