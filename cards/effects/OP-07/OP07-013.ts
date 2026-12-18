import type { CardScript } from '../../src/dsl.ts';

/** OP07-013 Masked Deuce. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_013: CardScript = {
  cardId: 'OP07-013',
  textHash: '15ee655c81626e',
  verified: {
    source: 'cards/overrides/OP07-013.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'If your Leader is [Portgas.D.Ace]: look at 5; reveal up to 1 [Portgas.D.Ace] or red Event and add it to your hand; place the rest at the bottom in any order',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            leader: {
              name: 'Portgas.D.Ace',
            },
          },
          then: [
            {
              do: {
                lookAtTop: {
                  n: 5,
                  take: [
                    {
                      pick: {
                        upTo: 1,
                      },
                      filter: {
                        any: [
                          {
                            name: 'Portgas.D.Ace',
                          },
                          {
                            all: [
                              {
                                color: 'Red',
                              },
                              {
                                category: ['Event'],
                              },
                            ],
                          },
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
    },
  ],
  rulings: [
    'Reading: "red Event" is an Event whose colours include red (a multicolour Event with red qualifies)',
  ],
};
