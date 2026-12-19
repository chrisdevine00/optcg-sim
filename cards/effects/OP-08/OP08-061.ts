import type { CardScript } from '../../src/dsl.ts';

/** OP08-061 Charlotte Oven. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_061: CardScript = {
  cardId: 'OP08-061',
  textHash: '0c583afde144a4',
  verified: {
    source: 'cards/overrides/OP08-061.json (Limitless page, cross-checked 2026-11-24)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: "DON!! −1: K.O. up to 1 of your opponent's Characters with a cost of 3 or less",
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [
        {
          donMinus: 1,
        },
      ],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 3,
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
