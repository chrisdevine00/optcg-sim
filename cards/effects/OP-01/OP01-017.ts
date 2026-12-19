import type { CardScript } from '../../src/dsl.ts';

/** OP01-017 Nico Robin. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_017: CardScript = {
  cardId: 'OP01-017',
  textHash: '0b4ea7b5de0cab',
  verified: {
    source: 'cards/overrides/OP01-017.json (Limitless OP-01 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: "[DON!! x1] K.O. up to 1 of your opponent's Characters with 3000 power or less",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { power: { lte: 3000 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
