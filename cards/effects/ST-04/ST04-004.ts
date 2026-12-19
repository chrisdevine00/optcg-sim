import type { CardScript } from '../../src/dsl.ts';

/** ST04-004 King. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g3.md). */
export const ST04_004: CardScript = {
  cardId: 'ST04-004',
  textHash: '041e31cfe79875',
  verified: {
    source:
      'cards/overrides/ST04-004.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: "DON!! -1: K.O. up to 1 of your opponent's Characters with a cost of 4 or less",
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 4 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
