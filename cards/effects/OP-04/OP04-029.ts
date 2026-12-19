import type { CardScript } from '../../src/dsl.ts';

/** OP04-029 Dellinger. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_029: CardScript = {
  cardId: 'OP04-029',
  textHash: '07d66a402b502b',
  verified: {
    source:
      'cards/overrides/OP04-029.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'end-of-turn',
      label: '[End of Your Turn] Set up to 1 of your DON!! cards as active',
      kind: 'auto',
      when: ['endOfYourTurn'],
      effect: [
        {
          do: {
            setActive: {
              from: 'donCostArea',
              owner: 'you',
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (as ST24-003): "up to 1" is asked as a count (0 or 1) when you have a rested DON!! card; with none there is no prompt',
  ],
};
