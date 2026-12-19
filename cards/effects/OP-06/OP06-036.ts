import type { CardScript } from '../../src/dsl.ts';

/** OP06-036 Ryuma. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_036: CardScript = {
  cardId: 'OP06-036',
  textHash: '187de0aa3b6287',
  verified: {
    source: 'cards/overrides/OP06-036.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'ko',
      label: "K.O. up to 1 of your opponent's rested Characters with a cost of 4 or less",
      kind: 'auto',
      when: ['onPlay', 'onKO'],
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
