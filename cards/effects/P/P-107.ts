import type { CardScript } from '../../src/dsl.ts';

/** P-107 Gol.D.Roger. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_107: CardScript = {
  cardId: 'P-107',
  textHash: '018a1c32e1481a',
  verified: { source: 'cards/overrides/P-107.json (card text in cards/data)', date: '2026-12-21' },
  abilities: [
    {
      id: 'on-play',
      label:
        "[On Play] If either you or your opponent has 10 DON!! cards on the field, your Leader gains +2000 power until the end of your opponent's next End Phase",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            any: [
              { cmp: [{ donOnField: 'you' }, '>=', 10] },
              { cmp: [{ donOnField: 'opponent' }, '>=', 10] },
            ],
          },
          then: [
            {
              do: {
                power: {
                  target: { from: 'leader', owner: 'you' },
                  amount: 2000,
                  duration: 'untilEndOfOpponentsNextTurn',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading: DON!! on the field is the cost area plus given DON!! (OP05-040 audit R5); the colon-less "If" is an effect `if`',
  ],
};
