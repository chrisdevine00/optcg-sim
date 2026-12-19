import type { CardScript } from '../../src/dsl.ts';

/** OP06-092 Brook. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_092: CardScript = {
  cardId: 'OP06-092',
  textHash: '00c749984778fb',
  verified: {
    source: 'cards/overrides/OP06-092.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Choose one: trash up to 1 opponent Character with cost 4 or less; or your opponent places 3 cards from their trash at the bottom of their deck',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          chooseOne: [
            [
              {
                do: {
                  move: {
                    what: {
                      from: 'characters',
                      owner: 'opponent',
                      filter: {
                        cost: {
                          lte: 4,
                        },
                      },
                      pick: {
                        upTo: 1,
                      },
                    },
                    to: {
                      zone: 'trash',
                    },
                  },
                },
              },
            ],
            [
              {
                do: {
                  move: {
                    what: {
                      from: 'trash',
                      owner: 'opponent',
                      chooser: 'opponent',
                      pick: {
                        exactly: 3,
                      },
                    },
                    to: {
                      zone: 'deck',
                      position: 'bottom',
                    },
                  },
                },
              },
            ],
          ],
          labels: [
            "Trash up to 1 of your opponent's Characters with a cost of 4 or less",
            'Your opponent places 3 cards from their trash at the bottom of their deck',
          ],
        },
      ],
    },
  ],
};
