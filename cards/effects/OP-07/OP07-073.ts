import type { CardScript } from '../../src/dsl.ts';

/** OP07-073 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_073: CardScript = {
  cardId: 'OP07-073',
  textHash: '0ce826d8788ca4',
  verified: {
    source: 'cards/overrides/OP07-073.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'Once per turn, DON!! −3: if your opponent has 3 or more Characters, set this Character as active',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [{ donMinus: 3 }],
      effect: [
        {
          if: { cmp: [{ count: { from: 'characters', owner: 'opponent' } }, '>=', 3] },
          then: [{ do: { setActive: { from: 'self', owner: 'you' } } }],
        },
      ],
    },
  ],
  rulings: [
    'reading: the "If" is after the cost colon, so it is an effect condition: the DON!! −3 is paid and nothing happens when the opponent has 2 or fewer Characters',
  ],
};
