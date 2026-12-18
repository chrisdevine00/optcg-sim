import type { CardScript } from '../../src/dsl.ts';

/** OP08-053 Thank You...for Loving Me!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_053: CardScript = {
  cardId: 'OP08-053',
  textHash: '178889c7eb845f',
  verified: {
    source: 'cards/overrides/OP08-053.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'If your Leader\'s type includes "Whitebeard Pirates", look at 3, reveal up to 1 Whitebeard Pirates or [Monkey.D.Luffy] card to your hand, place the rest at the top or bottom in any order',
      kind: 'activate',
      when: 'main',
      effect: [
        {
          if: {
            leader: {
              typeIncludes: 'Whitebeard Pirates',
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
                        any: [
                          {
                            typeIncludes: 'Whitebeard Pirates',
                          },
                          {
                            name: 'Monkey.D.Luffy',
                          },
                        ],
                      },
                      reveal: true,
                      to: 'hand',
                    },
                  ],
                  rest: 'topOrBottomAnyOrder',
                },
              },
            },
          ],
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
    'the Leader check is a public condition: with another Leader the Event is played and nothing happens; "type including" is a substring of a type (CR 2-4-3-1); the search may take nothing',
    'the rest goes to the top or bottom together (one choice), then in the order picked, as OP11-049',
  ],
};
