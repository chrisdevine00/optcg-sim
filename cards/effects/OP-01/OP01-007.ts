import type { CardScript } from '../../src/dsl.ts';

/** OP01-007 Caribou. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_007: CardScript = {
  cardId: 'OP01-007',
  textHash: '0eee213908ffc4',
  verified: {
    source: 'cards/overrides/OP01-007.json (Limitless OP-01 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-ko',
      label: "[On K.O.] K.O. up to 1 of your opponent's Characters with 4000 power or less",
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { power: { lte: 4000 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
