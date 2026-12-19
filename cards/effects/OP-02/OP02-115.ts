import type { CardScript } from '../../src/dsl.ts';

/** OP02-115 Monkey.D.Garp. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g5.md). */
export const OP02_115: CardScript = {
  cardId: 'OP02-115',
  textHash: '0313e0d2f0e4a1',
  verified: {
    source:
      'cards/overrides/OP02-115.json (official OP-02 card list and Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label: "[DON!! x2] K.O. up to 1 of your opponent's Characters with a cost of 0",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 2 }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { eq: 0 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
