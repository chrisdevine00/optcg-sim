import type { CardScript } from '../../src/dsl.ts';

/** OP01-056 Demon Face. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g3.md). */
export const OP01_056: CardScript = {
  cardId: 'OP01-056',
  textHash: '09d01a3179c833',
  verified: {
    source: 'cards/overrides/OP01-056.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label: "[Main] K.O. up to 2 of your opponent's rested Characters with a cost of 5 or less",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { all: [{ state: 'rested' }, { cost: { lte: 5 } }] },
              pick: { upTo: 2 },
            },
          },
        },
      ],
    },
  ],
};
