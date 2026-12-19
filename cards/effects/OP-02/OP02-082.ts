import type { CardScript } from '../../src/dsl.ts';

/** OP02-082 Byrnndi World. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g4.md). */
export const OP02_082: CardScript = {
  cardId: 'OP02-082',
  textHash: '08a6d5cf934e89',
  verified: {
    source:
      'cards/overrides/OP02-082.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      kind: 'activate',
      when: 'activateMain',
      label: 'DON!! -8: this Character gains +792000 power during this turn',
      cost: [{ donMinus: 8 }],
      effect: [
        {
          do: {
            power: {
              target: { from: 'self', owner: 'you' },
              amount: 792000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-OP02 Q59: the number +792000 is correct'],
};
