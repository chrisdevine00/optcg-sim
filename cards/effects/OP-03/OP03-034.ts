import type { CardScript } from '../../src/dsl.ts';

/** OP03-034 Buchi. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g2.md). */
export const OP03_034: CardScript = {
  cardId: 'OP03-034',
  textHash: '036bbda66c4782',
  verified: {
    source: 'cards/overrides/OP03-034.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: "[On Play] K.O. up to 1 of your opponent's rested Characters with a cost of 2 or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { all: [{ state: 'rested' }, { cost: { lte: 2 } }] },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
