import type { CardScript } from '../../src/dsl.ts';

/** OP08-092 Page One. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_092: CardScript = {
  cardId: 'OP08-092',
  textHash: '186b92027a44e9',
  verified: {
    source: 'cards/overrides/OP08-092.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Play up to 1 [Ulti] with a cost of 4 or less from your trash',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'trash',
                owner: 'you',
                filter: {
                  all: [
                    {
                      category: ['Character'],
                    },
                    {
                      name: 'Ulti',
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
            },
          },
        },
      ],
    },
  ],
};
