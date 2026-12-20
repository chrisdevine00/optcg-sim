import type { CardScript } from '../../src/dsl.ts';

/** ST01-014 Guard Point. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g1.md). */
export const ST01_014: CardScript = {
  cardId: 'ST01-014',
  textHash: '0e41f6aa0950f1',
  verified: {
    source:
      'cards/overrides/ST01-014.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        '[Counter] Up to 1 of your Leader or Character cards gains +3000 power during this battle',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 3000,
              duration: 'battle',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label:
        '[Trigger] Up to 1 of your Leader or Character cards gains +1000 power during this turn',
      kind: 'trigger',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 1000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
