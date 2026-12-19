import type { CardScript } from '../../src/dsl.ts';

/** OP02-034 Tony Tony.Chopper. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP02_034: CardScript = {
  cardId: 'OP02-034',
  textHash: '007d8ca1402e6f',
  verified: {
    source: 'cards/overrides/OP02-034.json (Limitless OP-02 text page, card text in cards/data)',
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
      label: "[DON!! x1] Rest up to 1 of your opponent's Characters with a cost of 2 or less",
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 2,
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
