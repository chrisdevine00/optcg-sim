import type { CardScript } from '../../src/dsl.ts';

/** EB01-037 Mr. 9. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_037: CardScript = {
  cardId: 'EB01-037',
  textHash: '0a650f809aed0a',
  verified: {
    source: 'cards/overrides/EB01-037.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'opp-attack',
      label: "DON!! -1: K.O. up to 1 of your opponent's Characters with a cost of 2 or less",
      kind: 'auto',
      when: ['onOpponentAttack'],
      oncePerTurn: true,
      cost: [
        {
          donMinus: 1,
        },
      ],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 2,
                },
              },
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
