import type { CardScript } from '../../src/dsl.ts';

/** OP05-051 Borsalino. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_051: CardScript = {
  cardId: 'OP05-051',
  textHash: '0cac4a8c5c4f90',
  verified: {
    source: 'cards/overrides/OP05-051.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-play',
      label: "Place up to 1 Character with a cost of 4 or less at the bottom of its owner's deck",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: {
                  cost: {
                    lte: 4,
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
  ],
};
