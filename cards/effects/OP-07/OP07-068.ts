import type { CardScript } from '../../src/dsl.ts';

/** OP07-068 Hamburg. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_068: CardScript = {
  cardId: 'OP07-068',
  textHash: '1aeea043a6ca21',
  verified: {
    source: 'cards/overrides/OP07-068.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      label:
        "If your DON!! on the field are equal or fewer than your opponent's, add up to 1 DON!! card from your DON!! deck and rest it",
      effect: [
        {
          if: {
            cmp: [
              {
                donOnField: 'you',
              },
              '<=',
              {
                donOnField: 'opponent',
              },
            ],
          },
          then: [
            {
              do: {
                addDon: [
                  {
                    n: 1,
                    state: 'rested',
                    upTo: true,
                  },
                ],
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading (audit R13): donOnField counts the cost area and given DON!!; "up to 1" asks to add or not',
  ],
};
