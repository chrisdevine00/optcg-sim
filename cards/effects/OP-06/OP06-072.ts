import type { CardScript } from '../../src/dsl.ts';

/** OP06-072 Cosette. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_072: CardScript = {
  cardId: 'OP06-072',
  textHash: '1f2633f0784007',
  verified: {
    source:
      'cards/overrides/OP06-072.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'blocker',
      label:
        'If your Leader has the {GERMA 66} type and you have at least 2 fewer DON!! than your opponent, this Character gains [Blocker]',
      kind: 'permanent',
      conditions: [
        {
          leader: {
            type: 'GERMA 66',
          },
        },
        {
          cmp: [
            {
              sum: [
                {
                  donOnField: 'you',
                },
                2,
              ],
            },
            '<=',
            {
              donOnField: 'opponent',
            },
          ],
        },
      ],
      apply: [
        {
          grant: {
            target: {
              from: 'self',
              owner: 'you',
            },
            keyword: 'Blocker',
          },
        },
      ],
    },
  ],
  rulings: [
    "QA-OP06 Q31: read live when the Blocker is declared; if the opponent's DON!! drop so the gap is under 2 the Blocker cannot be activated",
    'reading R14: "at least 2 less" is yours + 2 <= theirs, counting the cost area and given DON!!',
  ],
};
