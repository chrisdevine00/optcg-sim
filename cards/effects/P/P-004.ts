import type { CardScript } from '../../src/dsl.ts';

/** P-004 Crocodile. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const P_004: CardScript = {
  cardId: 'P-004',
  textHash: '19d06aab9eeb8b',
  verified: {
    source:
      'cards/overrides/P-004.json (official card list, series 569901, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'blocker',
      label: '[DON!! x1] This Character gains [Blocker]',
      kind: 'permanent',
      conditions: [
        {
          donGiven: 1,
        },
      ],
      apply: [
        {
          grant: {
            target: {
              from: 'self',
              owner: 'you',
            },
            keyword: 'Blocker',
          },
        },
      ],
    },
  ],
  rulings: ['QA-PROMO Q3: after blocking, the new target stays if the DON!! leave'],
};
