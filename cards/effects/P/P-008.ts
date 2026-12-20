import type { CardScript } from '../../src/dsl.ts';

/** P-008 Yamato. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const P_008: CardScript = {
  cardId: 'P-008',
  textHash: '1314ae08d57ca0',
  verified: {
    source:
      'cards/overrides/P-008.json (official card list, series 569901, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      kind: 'activate',
      when: 'activateMain',
      label:
        "You may rest this Character: rest 1 of your opponent's Characters with a cost of 2 or less",
      cost: [
        {
          restSelf: true,
        },
      ],
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 2,
                },
              },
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
    'QA-PROMO Q6: may be activated (the cost paid) with no valid target; "1" is not "up to 1", so with a target one must be rested',
  ],
};
