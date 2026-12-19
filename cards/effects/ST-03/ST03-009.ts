import type { CardScript } from '../../src/dsl.ts';

/** ST03-009 Donquixote Doflamingo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST03_009: CardScript = {
  cardId: 'ST03-009',
  textHash: '09e0e1a6c3d3af',
  verified: {
    source: 'cards/overrides/ST03-009.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: "Return up to 1 Character with a cost of 7 or less to the owner's hand",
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
                    lte: 7,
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
  rulings: ['QA-ST03 Q46: this Character or another of yours may be returned'],
};
