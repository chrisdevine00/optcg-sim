import type { CardScript } from '../../src/dsl.ts';

/** OP02-029 Carrot. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP02_029: CardScript = {
  cardId: 'OP02-029',
  textHash: '07d66a402b502b',
  verified: {
    source: 'cards/overrides/OP02-029.json (Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'end-of-turn',
      kind: 'auto',
      when: ['endOfYourTurn'],
      label: '[End of Your Turn] Set up to 1 of your DON!! cards as active',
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
    'reading (as OP04-029): "up to 1" is asked as a count (0 or 1) when you have a rested DON!! card; with none there is no prompt',
  ],
};
