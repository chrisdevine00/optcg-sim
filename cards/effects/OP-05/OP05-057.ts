import type { CardScript } from '../../src/dsl.ts';

/** OP05-057 Hound Blaze. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_057: CardScript = {
  cardId: 'OP05-057',
  textHash: '1a15c33df7f384',
  verified: {
    source: 'cards/overrides/OP05-057.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'main',
      label:
        "Up to 1 of your Leader or Character cards gains +3000 power during this turn; then place up to 1 Character with a cost of 2 or less at the bottom of its owner's deck",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              amount: 3000,
              duration: 'thisTurn',
            },
          },
        },
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: {
                  cost: {
                    lte: 2,
                  },
                },
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'deck',
                position: 'bottom',
              },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "Return up to 1 Character with a cost of 3 or less to its owner's hand",
      kind: 'trigger',
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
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
                zone: 'hand',
              },
            },
          },
        },
      ],
    },
  ],
};
