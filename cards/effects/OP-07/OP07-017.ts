import type { CardScript } from '../../src/dsl.ts';

/** OP07-017 Dragon Breath. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_017: CardScript = {
  cardId: 'OP07-017',
  textHash: '08dd82cd903646',
  verified: {
    source: 'cards/overrides/OP07-017.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "K.O. up to 1 of your opponent's Characters with 3000 power or less and up to 1 of your opponent's Stages with a cost of 1 or less",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                power: {
                  lte: 3000,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
        {
          do: {
            ko: {
              from: 'stage',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 1,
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
      label: "Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [
        {
          do: {
            activate: {
              ability: 'main',
              of: 'self',
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-OP07 Q7: either target alone is fine; the two picks are independent'],
};
