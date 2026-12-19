import type { CardScript } from '../../src/dsl.ts';

/** OP06-091 Victoria Cindry. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_091: CardScript = {
  cardId: 'OP06-091',
  textHash: '046717b57d397f',
  verified: {
    source: 'cards/overrides/OP06-091.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'If your Leader has the {Thriller Bark Pirates} type, trash 5 cards from the top of your deck',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            leader: {
              type: 'Thriller Bark Pirates',
            },
          },
          then: [
            {
              do: {
                mill: {
                  player: 'you',
                  n: 5,
                },
              },
            },
          ],
        },
      ],
    },
  ],
};
