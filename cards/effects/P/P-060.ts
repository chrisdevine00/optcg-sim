import type { CardScript } from '../../src/dsl.ts';

/** P-060 Tot Musica. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_060: CardScript = {
  cardId: 'P-060',
  textHash: '083ab79700f910',
  verified: {
    source: 'cards/overrides/P-060.json (card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label: "You may rest 1 of your [Uta] cards: rest up to 2 of your opponent's DON!! cards",
      kind: 'activate',
      when: 'main',
      cost: [
        {
          rest: {
            from: ['leader', 'characters'],
            owner: 'you',
            filter: {
              name: 'Uta',
            },
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      costOptional: true,
      effect: [
        {
          do: {
            rest: {
              from: 'donCostArea',
              owner: 'opponent',
              pick: {
                upTo: 2,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-PROMO Q29: the [Uta] cost may be your Leader or a Character, and it must be active to be rested',
    "reading: only active DON!! in the opponent's cost area can be rested; DON!! given to their cards are not chosen",
  ],
};
