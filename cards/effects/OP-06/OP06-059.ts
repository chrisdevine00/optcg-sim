import type { CardScript } from '../../src/dsl.ts';

/** OP06-059 White Snake. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_059: CardScript = {
  cardId: 'OP06-059',
  textHash: '00b740946d9510',
  verified: {
    source: 'cards/overrides/OP06-059.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label: 'Up to 1 Leader or Character gains +1000 power during this turn, and draw 1',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 1000,
              duration: 'thisTurn',
            },
          },
        },
        { do: { draw: 1 } },
      ],
    },
    {
      id: 'trigger',
      label:
        'Look at 5 cards from the top of your deck and place them at the top or bottom in any order',
      kind: 'trigger',
      effect: [{ do: { lookAtTop: { n: 5, take: [], rest: 'topOrBottomAnyOrder' } } }],
    },
  ],
  rulings: [
    'Same reading as OP15-066 and ST17-004: all 5 go to the top or all to the bottom, then are ordered (DECISIONS 2026-12-18, OP-08 R3); the draw happens even with no Leader or Character picked',
  ],
};
