import type { CardScript } from '../../src/dsl.ts';

/** OP02-083 Hannyabal. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g4.md). */
export const OP02_083: CardScript = {
  cardId: 'OP02-083',
  textHash: '15ed8acbf75843',
  verified: {
    source:
      'cards/overrides/OP02-083.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        'Look at 5; reveal up to 1 purple {Impel Down} card other than [Hannyabal] and add it to your hand; place the rest at the bottom in any order',
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                {
                  pick: { upTo: 1 },
                  filter: {
                    all: [
                      { color: 'Purple' },
                      { type: 'Impel Down' },
                      { not: { name: 'Hannyabal' } },
                    ],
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
