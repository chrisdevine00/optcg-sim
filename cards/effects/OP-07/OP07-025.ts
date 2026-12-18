import type { CardScript } from '../../src/dsl.ts';

/** OP07-025 Coribou. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_025: CardScript = {
  cardId: 'OP07-025',
  textHash: '1fc0e694698017',
  verified: {
    source: 'cards/overrides/OP07-025.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Play up to 1 [Caribou] with a cost of 4 or less from your hand rested',
      kind: 'auto',
      when: ['onPlay'],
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
                      name: 'Caribou',
                    },
                    {
                      cost: {
                        lte: 4,
                      },
                    },
                  ],
                },
                pick: {
                  upTo: 1,
                },
              },
              rested: true,
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'Reading: the pick is on public facts (name, cost) and is asked even with no [Caribou] in hand',
  ],
};
