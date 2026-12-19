import type { CardScript } from '../../src/dsl.ts';

/** OP02-072 Zephyr. Scripted from the verified text in cards/data (OP-02 group 1). */
export const OP02_072: CardScript = {
  cardId: 'OP02-072',
  textHash: '1bf31a23028668',
  verified: {
    source: 'cards/overrides/OP02-072.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "DON!! -4: K.O. up to 1 of your opponent's Characters with a cost of 3 or less; then this Leader gains +1000 power during this turn",
      kind: 'auto',
      when: ['whenAttacking'],
      cost: [{ donMinus: 4 }],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 3 } },
              pick: { upTo: 1 },
            },
          },
        },
        {
          do: {
            power: { target: { from: 'self', owner: 'you' }, amount: 1000, duration: 'thisTurn' },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: "Then" is not conditional on a K.O.: the +1000 happens once the cost is paid, even with no target',
  ],
};
