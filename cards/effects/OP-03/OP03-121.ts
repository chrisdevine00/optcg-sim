import type { CardScript } from '../../src/dsl.ts';

/** OP03-121 Thunder Bolt. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_121: CardScript = {
  cardId: 'OP03-121',
  textHash: '1bbd60b2c4995c',
  verified: {
    source:
      'cards/overrides/OP03-121.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "You may trash 1 card from the top of your Life cards: K.O. up to 1 of your opponent's Characters with a cost of 5 or less",
      kind: 'activate',
      when: 'main',
      cost: [
        {
          trashLife: 1,
        },
      ],
      costOptional: true,
      effect: [
        {
          do: {
            ko: {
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
    {
      id: 'trigger',
      label: "K.O. up to 1 of your opponent's Characters with a cost of 5 or less",
      kind: 'trigger',
      effect: [
        {
          do: {
            ko: {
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
    'reading: the Life card is trashed as a cost, not damage (no [Trigger]); the cost needs at least 1 Life card',
  ],
};
