import type { CardScript } from '../../src/dsl.ts';

/** OP07-022 Otama. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_022: CardScript = {
  cardId: 'OP07-022',
  textHash: '1320793af52102',
  verified: {
    source: 'cards/overrides/OP07-022.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 5 cards from the top of your deck; reveal up to 1 green {Land of Wano} card other than [Otama] and add it to your hand; place the rest at the bottom in any order',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                {
                  pick: { upTo: 1 },
                  filter: {
                    all: [{ color: 'Green' }, { type: 'Land of Wano' }, { not: { name: 'Otama' } }],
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
