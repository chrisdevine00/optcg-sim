import type { CardScript } from '../../src/dsl.ts';

/** ST03-005 Dracule Mihawk. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST03_005: CardScript = {
  cardId: 'ST03-005',
  textHash: '1babdeeeb8eb15',
  verified: {
    source: 'cards/overrides/ST03-005.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: '[DON!! x1] Draw 2 cards and trash 2 cards from your hand',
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
            draw: 2,
          },
        },
        {
          do: {
            trashFromHand: {
              from: 'hand',
              owner: 'you',
              pick: {
                exactly: 2,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-ST03 Q44: mandatory; a deck-out loses'],
};
