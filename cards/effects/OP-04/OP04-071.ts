import type { CardScript } from '../../src/dsl.ts';

/** OP04-071 Mr.4(Babe). */
export const OP04_071: CardScript = {
  cardId: 'OP04-071',
  textHash: '1ae095b59b671d',
  verified: {
    source: 'cards/overrides/OP04-071.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'block',
      label: 'DON!! -1: this Character gains [Blocker] and +1000 power during this battle',
      kind: 'auto',
      when: ['onOpponentAttack'],
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            grant: {
              target: { from: 'self', owner: 'you' },
              keyword: 'Blocker',
              duration: 'battle',
            },
          },
        },
        {
          do: {
            power: { target: { from: 'self', owner: 'you' }, amount: 1000, duration: 'battle' },
          },
        },
      ],
    },
  ],
  rulings: [
    'Reading R17: it may block the attack that triggered it; both effects last to the end of that battle',
  ],
};
