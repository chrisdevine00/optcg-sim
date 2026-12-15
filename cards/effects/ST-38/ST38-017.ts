import type { CardScript } from '../../src/dsl.ts';

/** ST38-017 I've Won. Soon the Poison Will Start to Take Effect.. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST38_017: CardScript = {
  cardId: 'ST38-017',
  textHash: '058ce07dc544bb',
  verified: {
    source: 'cards/overrides/ST38-017.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'main',
      label:
        'K.O. up to 1 of your opponent\'s Characters with a cost of 5 or less; then K.O. up to 1 of your Characters with a type including "Baroque Works"',
      kind: 'activate',
      when: 'main',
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
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'you',
              filter: {
                typeIncludes: 'Baroque Works',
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
  rulings: ['QA-ST38 ST38-017: each K.O. is its own "up to 1"; either may be skipped'],
};
