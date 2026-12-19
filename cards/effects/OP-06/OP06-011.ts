import type { CardScript } from '../../src/dsl.ts';

/** OP06-011. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_011: CardScript = {
  cardId: 'OP06-011',
  textHash: '0693ee100038a5',
  verified: {
    source: 'cards/overrides/OP06-011.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label: 'You may rest 1 of your [Uta]: +5000 power this turn',
      kind: 'activate',
      when: 'activateMain',
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'self',
                owner: 'you',
              },
              amount: 5000,
              duration: 'thisTurn',
            },
          },
        },
      ],
      oncePerTurn: true,
      cost: [
        {
          rest: {
            from: ['leader', 'characters'],
            owner: 'you',
            filter: {
              name: 'Uta',
            },
            pick: {
              exactly: 1,
            },
          },
        },
      ],
    },
  ],
};
