import type { CardScript } from '../../src/dsl.ts';

/** OP06-107 Kouzuki Momonosuke. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_107: CardScript = {
  cardId: 'OP06-107',
  textHash: '10decdf70d57d1',
  verified: {
    source: 'cards/overrides/OP06-107.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label:
        "Add up to 1 of your {Land of Wano} Characters other than [Kouzuki Momonosuke] to the top or bottom of the owner's Life face-up",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'you',
                filter: {
                  all: [
                    {
                      type: 'Land of Wano',
                    },
                    {
                      not: {
                        name: 'Kouzuki Momonosuke',
                      },
                    },
                  ],
                },
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'life',
                position: 'topOrBottom',
                faceUp: true,
              },
            },
          },
        },
      ],
    },
  ],
};
