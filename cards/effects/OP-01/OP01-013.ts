import type { CardScript } from '../../src/dsl.ts';

/** OP01-013 Sanji. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_013: CardScript = {
  cardId: 'OP01-013',
  textHash: '10c3898e528538',
  verified: {
    source: 'cards/overrides/OP01-013.json (Limitless OP-01 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may add 1 Life card to your hand: +2000 power this turn, then give this Character up to 2 rested DON!!',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [{ lifeToHand: { from: 'top', n: 1 } }],
      effect: [
        {
          do: {
            power: { target: { from: 'self', owner: 'you' }, amount: 2000, duration: 'thisTurn' },
          },
        },
        {
          do: {
            giveDon: {
              n: 2,
              state: 'rested',
              each: true,
              upTo: true,
              to: { from: 'characters', owner: 'you', filter: { isSelf: true } },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (audit R6): the top Life card',
    'reading (audit R7): 0 to 2 rested DON!! from the cost area, as many as are rested',
  ],
};
