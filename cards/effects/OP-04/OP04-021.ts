import type { CardScript } from '../../src/dsl.ts';

/** OP04-021 Viola. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_021: CardScript = {
  cardId: 'OP04-021',
  textHash: '0b466133400836',
  verified: {
    source:
      'cards/overrides/OP04-021.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'opp-attack',
      label: "(2): rest up to 1 of your opponent's DON!! cards",
      kind: 'auto',
      when: ['onOpponentAttack'],
      cost: [
        {
          restDon: 2,
        },
      ],
      effect: [
        {
          do: {
            rest: {
              from: 'donCostArea',
              owner: 'opponent',
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
};
