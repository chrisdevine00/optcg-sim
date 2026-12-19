import type { CardScript } from '../../src/dsl.ts';

/** OP04-084 Stussy. */
export const OP04_084: CardScript = {
  cardId: 'OP04-084',
  textHash: '0b3c7dc1b85a73',
  verified: {
    source: 'cards/overrides/OP04-084.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 3 cards from the top of your deck and play up to 1 {CP} Character other than [Stussy] with a cost of 2 or less; trash the rest',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 3,
              take: [
                {
                  pick: { upTo: 1 },
                  filter: {
                    all: [
                      { category: ['Character'] },
                      { typeIncludes: 'CP' },
                      { not: { name: 'Stussy' } },
                      { cost: { lte: 2 } },
                    ],
                  },
                  to: 'play',
                },
              ],
              rest: 'trash',
            },
          },
        },
      ],
    },
  ],
};
