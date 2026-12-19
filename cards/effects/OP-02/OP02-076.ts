import type { CardScript } from '../../src/dsl.ts';

/** OP02-076 Shiryu. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g4.md). */
export const OP02_076: CardScript = {
  cardId: 'OP02-076',
  textHash: '1e2d976469c657',
  verified: {
    source:
      'cards/overrides/OP02-076.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label: "DON!! -1: K.O. up to 1 of your opponent's Characters with a cost of 1 or less",
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 1 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
