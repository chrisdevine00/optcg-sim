import type { CardScript } from '../../src/dsl.ts';

/** OP07-075 Slow-Slow Beam. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_075: CardScript = {
  cardId: 'OP07-075',
  textHash: '09f81ce9aa68b7',
  verified: {
    source: 'cards/overrides/OP07-075.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      kind: 'activate',
      when: 'counter',
      costOptional: true,
      cost: [
        {
          donMinus: 1,
        },
      ],
      label:
        "DON!! -1: give up to 1 each of your opponent's Leader and Character cards -2000 power during this turn",
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'leader',
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
              },
              amount: -2000,
              duration: 'thisTurn',
            },
          },
        },
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
              },
              amount: -2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: "up to 1 each" is two independent "up to 1" picks, either may be left empty; the DON!! -1 is optional (CR 8-3-1-4)',
  ],
};
