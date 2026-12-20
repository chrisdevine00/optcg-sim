import type { CardScript } from '../../src/dsl.ts';

/** P-003 Eustass"Captain"Kid. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const P_003: CardScript = {
  cardId: 'P-003',
  textHash: '1e097c7cc10c9e',
  verified: {
    source:
      'cards/overrides/P-003.json (official card list, series 569901, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'double-attack',
      label: '[DON!! x2] This Character gains [Double Attack]',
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
            keyword: 'Double Attack',
          },
        },
      ],
    },
  ],
};
