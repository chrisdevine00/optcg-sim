import type { CardScript } from '../../src/dsl.ts';

/** ST10-008 Shachi & Penguin. Scripted from the verified text in cards/data (ST-10-14 group 1). */
export const ST10_008: CardScript = {
  cardId: 'ST10-008',
  textHash: '1384930256e81d',
  verified: {
    source: 'cards/overrides/ST10-008.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'If you have 3 or less DON!! on your field, add up to 2 DON!! and rest them',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            cmp: [
              {
                donOnField: 'you',
              },
              '<=',
              3,
            ],
          },
          then: [
            {
              do: {
                addDon: [
                  {
                    n: 2,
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
  rulings: ['R4: "DON!! cards on your field" is the cost area plus given DON!!'],
};
