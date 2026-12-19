import type { CardScript } from '../../src/dsl.ts';

/** OP08-100 South Bird. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_100: CardScript = {
  cardId: 'OP08-100',
  textHash: '110238eab6ffee',
  verified: {
    source: 'cards/overrides/OP08-100.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 7 cards from the top of your deck and play up to 1 [Upper Yard]; place the rest at the bottom in any order',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 7,
              take: [
                {
                  pick: {
                    upTo: 1,
                  },
                  filter: {
                    name: 'Upper Yard',
                  },
                  to: 'play',
                },
              ],
              rest: 'bottomAnyOrder',
            },
          },
        },
      ],
    },
  ],
};
