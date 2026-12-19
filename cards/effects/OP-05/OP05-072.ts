import type { CardScript } from '../../src/dsl.ts';

/** OP05-072 Hone-Kichi. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_072: CardScript = {
  cardId: 'OP05-072',
  textHash: '12df3cf3aae91b',
  verified: {
    source: 'cards/overrides/OP05-072.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "If you have 8 or more DON!!, give up to 2 of your opponent's Characters -2000 power during this turn",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: { cmp: [{ donOnField: 'you' }, '>=', 8] },
          then: [
            {
              do: {
                power: {
                  target: { from: 'characters', owner: 'opponent', pick: { upTo: 2 } },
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
