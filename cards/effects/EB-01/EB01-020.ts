import type { CardScript } from '../../src/dsl.ts';

/** EB01-020 Chambres. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_020: CardScript = {
  cardId: 'EB01-020',
  textHash: '011ead31c7ce5c',
  verified: {
    source: 'cards/overrides/EB01-020.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'If your Leader is {Supernovas}: return 1 of your Characters to hand, and play up to 1 Character with a cost of 2 or less from your hand of a different color',
      kind: 'activate',
      when: 'main',
      effect: [
        {
          if: { leader: { type: 'Supernovas' } },
          then: [
            {
              do: {
                move: {
                  what: { from: 'characters', owner: 'you', pick: { exactly: 1 }, bind: 'R' },
                  to: { zone: 'hand' },
                },
              },
              label: 'returned',
            },
            {
              // QA-EB01 Q6: with no Character returned nothing is played.
              ifDid: 'returned',
              then: [
                {
                  do: {
                    play: {
                      what: {
                        from: 'hand',
                        owner: 'you',
                        filter: {
                          all: [
                            { category: ['Character'] },
                            { cost: { lte: 2 } },
                            // Owner (2026-12-21): not exactly the returned Character's color set.
                            { not: { sameColorsAs: 'R' } },
                          ],
                        },
                        pick: { upTo: 1 },
                      },
                    },
                  },
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: "Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [{ do: { activate: { ability: 'main', of: 'self' } } }],
    },
  ],
  rulings: [
    'QA-EB01 EB01-020 Q6: with no Character to return, no Character is played',
    'Owner (EB-01.11, 2026-12-21): "a different color" compares the color set as a whole; after a red/green Character, red/blue, mono-red and mono-green are legal, only red/green is not',
  ],
};
