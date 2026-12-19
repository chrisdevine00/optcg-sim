import type { CardScript } from '../../src/dsl.ts';

/** P-068 Sanji. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_068: CardScript = {
  cardId: 'P-068',
  textHash: '1146e172967180',
  verified: {
    source: 'cards/overrides/P-068.json (card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may trash this Character: look at 5 cards from the top of your deck and place them at the top or bottom in any order',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          trashSelf: true,
        },
      ],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [],
              rest: 'topOrBottomAnyOrder',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'ruling (QA-OP01 OP01-077, QA-OP17 Q23): all 5 cards go to the top or all to the bottom, in an order chosen, never split; with fewer than 5 cards, all of them',
  ],
};
