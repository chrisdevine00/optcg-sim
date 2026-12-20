import type { CardScript } from '../../src/dsl.ts';

/** P-006 Monkey.D.Luffy. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const P_006: CardScript = {
  cardId: 'P-006',
  textHash: '12530c13300c2c',
  verified: {
    source:
      'cards/overrides/P-006.json (official card list, series 569901, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'don-power',
      kind: 'permanent',
      label: '[DON!! x2] [Your Turn] This Character gains +2000 power',
      conditions: [
        {
          donGiven: 2,
        },
        {
          yourTurn: true,
        },
      ],
      apply: [
        {
          power: {
            target: {
              from: 'self',
              owner: 'you',
            },
            amount: 2000,
          },
        },
      ],
    },
  ],
};
