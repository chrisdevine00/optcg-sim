import type { CardScript } from '../../src/dsl.ts';

/** OP06-078 GERMA 66. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_078: CardScript = {
  cardId: 'OP06-078',
  textHash: '1ac6c3e15bd53b',
  verified: {
    source:
      'cards/overrides/OP06-078.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'Look at 5, reveal up to 1 card with a type including "GERMA" other than [GERMA 66] and add it to your hand; place the rest at the bottom',
      kind: 'activate',
      when: 'main',
      effect: [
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
                    all: [
                      {
                        typeIncludes: 'GERMA',
                      },
                      {
                        not: {
                          name: 'GERMA 66',
                        },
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
    {
      id: 'trigger',
      label: 'Draw 1 card',
      kind: 'trigger',
      effect: [
        {
          do: {
            draw: 1,
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: "type including GERMA" is a substring of a type ({GERMA 66}, {Kingdom of GERMA}); any card category; the search may take nothing',
  ],
};
