import type { CardScript } from '../../src/dsl.ts';

/** OP02-017 Masked Deuce. Scripted from the verified text in cards/data (OP-02 group 1). */
export const OP02_017: CardScript = {
  cardId: 'OP02-017',
  textHash: '14818da876e1a9',
  verified: {
    source: 'cards/overrides/OP02-017.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: "[DON!! x2] K.O. up to 1 of your opponent's Characters with 2000 power or less",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 2 }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { power: { lte: 2000 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
