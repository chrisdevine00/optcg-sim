import type { CardScript } from '../../src/dsl.ts';

/** EB01-053 Gastino. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_053: CardScript = {
  cardId: 'EB01-053',
  textHash: '036dcdc6d3d7cf',
  verified: {
    source: 'cards/overrides/EB01-053.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "Place up to 1 of your opponent's Characters with a cost of 3 or less at the top or bottom of their Life cards face-up",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'opponent',
                filter: {
                  cost: {
                    lte: 3,
                  },
                },
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'life',
                position: 'topOrBottom',
                faceUp: true,
              },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label:
        "Give up to a total of 2 of your opponent's Leader or Character cards -3000 power during this turn",
      kind: 'trigger',
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'opponent',
                pick: {
                  upTo: 2,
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
