import type { CardScript } from '../../src/dsl.ts';

/** ST10-012 Bepo. Scripted from the verified text in cards/data (ST-10-14 group 1). */
export const ST10_012: CardScript = {
  cardId: 'ST10-012',
  textHash: '09420f3441d4fb',
  verified: {
    source: 'cards/overrides/ST10-012.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'don-catch-up',
      label:
        'If your opponent has more DON!! on their field than you, add up to 1 DON!! and rest it',
      kind: 'auto',
      when: ['onPlay', 'whenAttacking'],
      effect: [
        {
          if: {
            cmp: [
              {
                donOnField: 'opponent',
              },
              '>',
              {
                donOnField: 'you',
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
  rulings: ['R4'],
};
