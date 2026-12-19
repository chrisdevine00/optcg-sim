import type { CardScript } from '../../src/dsl.ts';

/** OP07-039 Edward Weevil. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_039: CardScript = {
  cardId: 'OP07-039',
  textHash: '1e846e7b518422',
  verified: {
    source: 'cards/overrides/OP07-039.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        '[DON!! x1] Look at 3 cards from the top of your deck and place them at the top or bottom of the deck in any order',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 3,
              take: [],
              rest: 'topOrBottomAnyOrder',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'Reading (as EB02-023 and OP11-049): all three cards go to the top or all to the bottom (one choice), then in the order picked',
  ],
};
