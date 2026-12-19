import type { CardScript } from '../../src/dsl.ts';

/** OP02-058 Buggy. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g3.md). */
export const OP02_058: CardScript = {
  cardId: 'OP02-058',
  textHash: '101ea4370b01b1',
  verified: {
    source:
      'cards/overrides/OP02-058.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        'Look at 5; reveal up to 1 blue {Impel Down} card other than [Buggy] and add it to your hand; place the rest at the bottom in any order',
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                {
                  pick: { upTo: 1 },
                  filter: {
                    all: [{ color: 'Blue' }, { type: 'Impel Down' }, { not: { name: 'Buggy' } }],
                  },
                  reveal: true,
                  to: 'hand',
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
