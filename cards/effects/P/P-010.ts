import type { CardScript } from '../../src/dsl.ts';

/** P-010 Kaido. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const P_010: CardScript = {
  cardId: 'P-010',
  textHash: '141b4dd181597b',
  verified: {
    source:
      'cards/overrides/P-010.json (official card list, series 569901, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'end',
      kind: 'auto',
      when: ['endOfYourTurn'],
      label: '[End of Your Turn] Add 1 DON!! card from your DON!! deck and set it as active',
      effect: [
        {
          do: {
            addDon: [
              {
                n: 1,
                state: 'active',
              },
            ],
          },
        },
      ],
    },
  ],
  rulings: ['reading: "1", not "up to 1" (as the DON!! deck allows)'],
};
