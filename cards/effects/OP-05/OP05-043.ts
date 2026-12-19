import type { CardScript } from '../../src/dsl.ts';

/** OP05-043 Ulti. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_043: CardScript = {
  cardId: 'OP05-043',
  textHash: '16fe6a2a9a7d77',
  verified: {
    source: 'cards/overrides/OP05-043.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'If your Leader is multicolored, look at 3 cards from the top of your deck and add up to 1 to your hand; place the rest at the top or bottom in any order',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            leader: {
              multicolor: true,
            },
          },
          then: [
            {
              do: {
                lookAtTop: {
                  n: 3,
                  take: [
                    {
                      pick: {
                        upTo: 1,
                      },
                      to: 'hand',
                    },
                  ],
                  rest: 'topOrBottomAnyOrder',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'as OP11-049: the rest all go to the top or all to the bottom (topOrBottom is one choice); the card taken is not revealed',
  ],
};
