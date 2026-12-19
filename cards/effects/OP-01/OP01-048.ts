import type { CardScript } from '../../src/dsl.ts';

/** OP01-048 Nekomamushi. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g3.md). */
export const OP01_048: CardScript = {
  cardId: 'OP01-048',
  textHash: '02bc9d9774eb4d',
  verified: {
    source: 'cards/overrides/OP01-048.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: "[On Play] Rest up to 1 of your opponent's Characters with a cost of 3 or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 3 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
