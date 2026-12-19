import type { CardScript } from '../../src/dsl.ts';

/** OP03-086 Spandam. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g4.md). */
export const OP03_086: CardScript = {
  cardId: 'OP03-086',
  textHash: '0dab04ad1b5730',
  verified: {
    source: 'cards/overrides/OP03-086.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        '[On Play] If your Leader\'s type includes "CP", look at 3 cards from the top of your deck; reveal up to 1 card with a type including "CP" other than [Spandam] and add it to your hand. Then, trash the rest',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            leader: {
              typeIncludes: 'CP',
            },
          },
          then: [
            {
              do: {
                lookAtTop: {
                  n: 3,
                  take: [
                    {
                      pick: {
                        upTo: 1,
                      },
                      filter: {
                        all: [
                          {
                            typeIncludes: 'CP',
                          },
                          {
                            not: {
                              name: 'Spandam',
                            },
                          },
                        ],
                      },
                      reveal: true,
                      to: 'hand',
                    },
                  ],
                  rest: 'trash',
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading: the Leader check is an effect condition (no cost colon); a type including "CP" is any type containing CP (CP9, CP0, CP6 ...); the search may take nothing, and every card not taken is trashed',
  ],
};
