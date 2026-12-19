import type { CardScript } from '../../src/dsl.ts';

/** ST05-004 Uta. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g3.md). */
export const ST05_004: CardScript = {
  cardId: 'ST05-004',
  textHash: '1a9fa180c4e0a0',
  verified: {
    source:
      'cards/overrides/ST05-004.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-block',
      label: "DON!! -1: rest up to 1 of your opponent's Characters with a cost of 5 or less",
      kind: 'auto',
      when: ['onBlock'],
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 5 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
