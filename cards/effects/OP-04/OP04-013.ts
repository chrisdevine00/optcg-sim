import type { CardScript } from '../../src/dsl.ts';

/** OP04-013. Scripted from the verified text in cards/data (docs/research/OP-04-scripting-g1.md). */
export const OP04_013: CardScript = {
  cardId: 'OP04-013',
  textHash: '172bbfb7ffe5b2',
  verified: {
    source: 'cards/overrides/OP04-013.json (official OP-04 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "[DON!! x1] [When Attacking] K.O. up to 1 of your opponent's Characters with 4000 power or less",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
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
