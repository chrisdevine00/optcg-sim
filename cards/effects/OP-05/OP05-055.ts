import type { CardScript } from '../../src/dsl.ts';

/** OP05-055 X.Drake. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_055: CardScript = {
  cardId: 'OP05-055',
  textHash: '02fe0756a8787c',
  verified: {
    source: 'cards/overrides/OP05-055.json (card text in cards/data)',
    date: '2026-11-24',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 5 cards from the top of your deck and place them at the top or bottom in any order',
      kind: 'auto',
      when: ['onPlay'],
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
    'as OP11-049: all the cards go to the top or all to the bottom (topOrBottom is one choice)',
  ],
};
