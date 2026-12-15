import type { CardScript } from '../../src/dsl.ts';

/** ST37-001 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST37_001: CardScript = {
  cardId: 'ST37-001',
  textHash: '154d4eb8a37b9e',
  verified: {
    source: 'cards/overrides/ST37-001.json (card text in cards/data)',
    date: '2026-12-15',
  },
  rules: [
    {
      deckRestriction: {
        not: {
          type: 'Alabasta',
        },
      },
    },
  ],
  abilities: [
    {
      id: 'when-attacking',
      label: 'Draw 2 cards; at the end of this turn, trash cards from your hand until you have 7',
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [
        {
          do: {
            draw: 2,
          },
        },
        {
          delayed: {
            at: 'endOfThisTurn',
          },
          do: [
            {
              forEach: {
                sum: [
                  {
                    hand: 'you',
                  },
                  -7,
                ],
              },
              do: [
                {
                  do: {
                    trashFromHand: {
                      from: 'hand',
                      owner: 'you',
                      pick: {
                        exactly: 1,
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
  ],
  rulings: [
    'QA-ST37 ST37-001: a card with {Alabasta} and another type is allowed in the deck',
    'QA-ST37 ST37-001: the hand is counted at the end of the turn; with 7 or fewer cards then, nothing is trashed',
  ],
};
