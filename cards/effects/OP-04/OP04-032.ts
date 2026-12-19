import type { CardScript } from '../../src/dsl.ts';

/** OP04-032 Baby 5. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_032: CardScript = {
  cardId: 'OP04-032',
  textHash: '1514bddd871f54',
  verified: {
    source:
      'cards/overrides/OP04-032.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'end-of-turn',
      label:
        '[End of Your Turn] You may trash this Character: set up to 2 of your DON!! cards as active',
      kind: 'auto',
      when: ['endOfYourTurn'],
      cost: [
        {
          trashSelf: true,
        },
      ],
      effect: [
        {
          do: {
            setActive: {
              from: 'donCostArea',
              owner: 'you',
              pick: {
                upTo: 2,
              },
            },
          },
        },
      ],
    },
  ],
};
