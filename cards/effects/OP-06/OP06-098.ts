import type { CardScript } from '../../src/dsl.ts';

/** OP06-098 Thriller Bark. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_098: CardScript = {
  cardId: 'OP06-098',
  textHash: '1d799cb278cd30',
  verified: {
    source: 'cards/overrides/OP06-098.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'Rest this Stage: if your Leader is {Thriller Bark Pirates}, play up to 1 {Thriller Bark Pirates} Character with cost 2 or less from your trash rested',
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          restDon: 1,
        },
        {
          restSelf: true,
        },
      ],
      effect: [
        {
          if: {
            leader: {
              type: 'Thriller Bark Pirates',
            },
          },
          then: [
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
                          type: 'Thriller Bark Pirates',
                        },
                        {
                          cost: {
                            lte: 2,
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
    },
  ],
};
