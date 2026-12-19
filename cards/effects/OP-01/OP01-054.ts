import type { CardScript } from '../../src/dsl.ts';

/** OP01-054 X.Drake. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g3.md). */
export const OP01_054: CardScript = {
  cardId: 'OP01-054',
  textHash: '172bdf4b5eb019',
  verified: {
    source: 'cards/overrides/OP01-054.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: "[On Play] K.O. up to 1 of your opponent's rested Characters with a cost of 4 or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { all: [{ state: 'rested' }, { cost: { lte: 4 } }] },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
