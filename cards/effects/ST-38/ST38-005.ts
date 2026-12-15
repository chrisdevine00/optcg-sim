import type { CardScript } from '../../src/dsl.ts';

/** ST38-005 Miss Doublefinger(Zala). Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST38_005: CardScript = {
  cardId: 'ST38-005',
  textHash: '00b2580f9d3788',
  verified: {
    source: 'cards/overrides/ST38-005.json (card text in cards/data)',
    date: '2026-12-15',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play-ko',
      label:
        '[On Play]/[On K.O.] Look at 3 cards from the top of your deck and place them at the top or bottom in any order; then draw 1 card and trash 1 card from your hand',
      kind: 'auto',
      when: ['onPlay', 'onKO'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 3,
              take: [],
              rest: 'topOrBottomAnyOrder',
            },
          },
        },
        {
          do: {
            draw: 1,
          },
        },
        {
          do: {
            trashFromHand: {
              from: 'hand',
              owner: 'you',
              pick: {
                exactly: 1,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-ST38 ST38-005: the 3 cards are not split; all go to the top or all to the bottom'],
};
