import type { CardScript } from '../../src/dsl.ts';

/** P-001 Monkey.D.Luffy. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const P_001: CardScript = {
  cardId: 'P-001',
  textHash: '13f2dec2b1fa8a',
  verified: {
    source:
      'cards/overrides/P-001.json (official card list, series 569901, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'rush',
      label: '[DON!! x2] This Character gains [Rush]',
      kind: 'permanent',
      conditions: [
        {
          donGiven: 2,
        },
      ],
      apply: [
        {
          grant: {
            target: {
              from: 'self',
              owner: 'you',
            },
            keyword: 'Rush',
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-PROMO Q1: an attack already declared stays valid if the DON!! leave (battle proceeds)',
  ],
};
