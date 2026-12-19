import type { CardScript } from '../../src/dsl.ts';

/** OP05-071 Bepo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_071: CardScript = {
  cardId: 'OP05-071',
  textHash: '0ea339a03dca10',
  verified: {
    source: 'cards/overrides/OP05-071.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "If your opponent has more DON!! than you, give up to 1 of your opponent's Characters -2000 power during this turn",
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          if: { cmp: [{ donOnField: 'opponent' }, '>', { donOnField: 'you' }] },
          then: [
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
    },
  ],
};
