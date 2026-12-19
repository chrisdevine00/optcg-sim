import type { CardScript } from '../../src/dsl.ts';

/** EB01-022 Inazuma. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_022: CardScript = {
  cardId: 'EB01-022',
  textHash: '190cca6913cba6',
  verified: {
    source: 'cards/overrides/EB01-022.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'end-turn',
      label: '[End of Your Turn] If you have 2 or less cards in your hand, draw 2 cards',
      kind: 'auto',
      when: ['endOfYourTurn'],
      effect: [
        {
          if: {
            cmp: [
              {
                hand: 'you',
              },
              '<=',
              2,
            ],
          },
          then: [
            {
              do: {
                draw: 2,
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-EB01 EB01-022: the hand is counted when it resolves, after another [End of Your Turn] draw',
  ],
};
