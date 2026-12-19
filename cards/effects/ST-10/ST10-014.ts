import type { CardScript } from '../../src/dsl.ts';

/** ST10-014 Wire. Scripted from the verified text in cards/data (ST-10-14 group 1). */
export const ST10_014: CardScript = {
  cardId: 'ST10-014',
  textHash: '0c786b7be455cd',
  verified: {
    source: 'cards/overrides/ST10-014.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'don-loot',
      label:
        'Once Per Turn, when a DON!! is returned to your DON!! deck: draw 1 card and trash 1 card from your hand',
      kind: 'auto',
      when: [
        {
          event: 'donReturned',
          owner: 'you',
        },
      ],
      oncePerTurn: true,
      effect: [
        {
          do: {
            draw: 1,
          },
        },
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
  rulings: [
    "QA-ST10 Q11: a DON!! returned by an opponent's effect counts; Q12: the draw and the trash are mandatory",
    'R3: no [Your Turn]: works on either turn',
  ],
};
