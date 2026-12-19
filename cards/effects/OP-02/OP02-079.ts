import type { CardScript } from '../../src/dsl.ts';

/** OP02-079 Douglas Bullet. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g4.md). */
export const OP02_079: CardScript = {
  cardId: 'OP02-079',
  textHash: '12bc3c17dbf53d',
  verified: {
    source:
      'cards/overrides/OP02-079.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label: "DON!! -1: rest up to 1 of your opponent's Characters with a cost of 4 or less",
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            rest: {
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
