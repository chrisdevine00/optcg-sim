import type { CardScript } from '../../src/dsl.ts';

/** ST01-001 Monkey.D.Luffy. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g1.md). */
export const ST01_001: CardScript = {
  cardId: 'ST01-001',
  textHash: '0cc15869324999',
  verified: {
    source:
      'cards/overrides/ST01-001.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'give-don',
      label: '[Once Per Turn] Give this Leader or 1 of your Characters up to 1 rested DON!! card',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      effect: [
        {
          do: {
            giveDon: {
              n: 1,
              state: 'rested',
              to: { from: ['leader', 'characters'], owner: 'you', pick: { exactly: 1 } },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-ST1-4 Q1, Q2: a given DON!! is not rested; whether the target is rested or active does not matter',
    'reading (as EB01-007): the target is picked, then the rested DON!! given; with no rested DON!! nothing is given',
  ],
};
