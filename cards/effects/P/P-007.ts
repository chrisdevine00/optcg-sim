import type { CardScript } from '../../src/dsl.ts';

/** P-007 Monkey.D.Luffy. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const P_007: CardScript = {
  cardId: 'P-007',
  textHash: '07769e921eca8e',
  verified: {
    source:
      'cards/overrides/P-007.json (official card list, series 569901, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'guard',
      kind: 'permanent',
      label:
        '[DON!! x1] This Character cannot be K.O.\'d in battle by "Strike" attribute Leaders or Characters',
      conditions: [
        {
          donGiven: 1,
        },
      ],
      apply: [
        {
          restrict: {
            target: {
              from: 'self',
              owner: 'you',
            },
            what: {
              cannotBeKOd: {
                cause: 'battle',
                by: {
                  attribute: 'Strike',
                },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-PROMO Q5: Leaders and Characters without <Strike> can still K.O. it in battle; effects too',
  ],
};
