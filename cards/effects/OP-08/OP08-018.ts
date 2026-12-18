import type { CardScript } from '../../src/dsl.ts';

/** OP08-018 Cloven Rose. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_018: CardScript = {
  cardId: 'OP08-018',
  textHash: '078fcadf668123',
  verified: {
    source: 'cards/overrides/OP08-018.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'Up to 3 of your Characters gain +1000 power this turn; then give up to 1 opponent Character -2000 power this turn',
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'characters',
                owner: 'you',
                pick: {
                  upTo: 3,
                },
              },
              amount: 1000,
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
    {
      id: 'trigger',
      label: 'Give up to 1 opponent Leader or Character -3000 power this turn',
      kind: 'trigger',
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
              },
              amount: -3000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
