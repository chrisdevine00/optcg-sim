import type { CardScript } from '../../src/dsl.ts';

/** EB01-051 Finger Pistol. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_051: CardScript = {
  cardId: 'EB01-051',
  textHash: '06a4df86b0811f',
  verified: {
    source: 'cards/overrides/EB01-051.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "Trash 2 cards from the top of your deck: K.O. up to 1 of your opponent's Characters with a cost of 5 or less",
      kind: 'activate',
      when: 'main',
      costOptional: true,
      cost: [
        {
          mill: 2,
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
  rulings: ['QA-EB01 Q19: the cost is not payable with 1 or fewer cards in the deck'],
};
