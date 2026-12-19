import type { CardScript } from '../../src/dsl.ts';

/** OP02-047 Paradise Totsuka. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g3.md). */
export const OP02_047: CardScript = {
  cardId: 'OP02-047',
  textHash: '0dc4c8ec3fd122',
  verified: {
    source:
      'cards/overrides/OP02-047.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      kind: 'activate',
      when: 'main',
      label: "Rest up to 1 of your opponent's Characters with a cost of 4 or less",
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
    {
      id: 'trigger',
      kind: 'trigger',
      label: "K.O. up to 1 of your opponent's rested Characters with a cost of 3 or less",
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { all: [{ state: 'rested' }, { cost: { lte: 3 } }] },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
