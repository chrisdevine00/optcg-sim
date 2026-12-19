import type { CardScript } from '../../src/dsl.ts';

/** OP07-011 Bluejam. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_011: CardScript = {
  cardId: 'OP07-011',
  textHash: '16a9ba80693206',
  verified: {
    source: 'cards/overrides/OP07-011.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: "[DON!! x1] K.O. up to 1 of your opponent's Characters with 2000 power or less",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                power: {
                  lte: 2000,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
};
