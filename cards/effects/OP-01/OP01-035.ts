import type { CardScript } from '../../src/dsl.ts';

/** OP01-035 Okiku. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_035: CardScript = {
  cardId: 'OP01-035',
  textHash: '139442d6aaa697',
  verified: {
    source: 'cards/overrides/OP01-035.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "[DON!! x1][When Attacking][Once Per Turn] Rest up to 1 of your opponent's Characters with a cost of 5 or less",
      kind: 'auto',
      when: ['whenAttacking'],
      oncePerTurn: true,
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 5 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q23: the target of the attack is already declared, so a Character rested by this cannot become it',
  ],
};
