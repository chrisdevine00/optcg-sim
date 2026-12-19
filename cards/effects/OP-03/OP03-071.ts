import type { CardScript } from '../../src/dsl.ts';

/** OP03-071 Rob Lucci. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g4.md). */
export const OP03_071: CardScript = {
  cardId: 'OP03-071',
  textHash: '07aacc89d8c05f',
  verified: {
    source: 'cards/overrides/OP03-071.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "[When Attacking] DON!! -1: Rest up to 1 of your opponent's Characters with a cost of 5 or less",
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
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 5,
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
  rulings: [
    'reading: opponent Characters only; an already rested one may be picked (a no-op); "up to 1" may rest none after the DON!! is returned',
  ],
};
