import type { CardScript } from '../../src/dsl.ts';

/** P-074 Portgas.D.Ace. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_074: CardScript = {
  cardId: 'P-074',
  textHash: '138e1e87dc3058',
  verified: {
    source: 'cards/overrides/P-074.json (card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "You may return this Character to the owner's hand: look at 5 cards from the top of your deck and place them at the top or bottom in any order",
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          move: {
            from: 'self',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
          to: {
            zone: 'hand',
          },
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
