import type { CardScript } from '../../src/dsl.ts';

/** OP02-044 Wanda. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP02_044: CardScript = {
  cardId: 'OP02-044',
  textHash: '1da3b7ff64b56d',
  verified: {
    source: 'cards/overrides/OP02-044.json (Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        'Play up to 1 {Minks} Character other than [Wanda] with a cost of 3 or less from your hand',
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [
                    {
                      category: ['Character'],
                    },
                    {
                      type: 'Minks',
                    },
                    {
                      not: {
                        name: 'Wanda',
                      },
                    },
                    {
                      cost: {
                        lte: 3,
                      },
                    },
                  ],
                },
                pick: {
                  upTo: 1,
                },
              },
            },
          },
        },
      ],
    },
  ],
};
