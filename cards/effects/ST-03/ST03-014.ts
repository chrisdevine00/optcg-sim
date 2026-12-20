import type { CardScript } from '../../src/dsl.ts';

/** ST03-014 Marshall.D.Teach. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST03_014: CardScript = {
  cardId: 'ST03-014',
  textHash: '1ea91743b95e1c',
  verified: {
    source: 'cards/overrides/ST03-014.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: "Return up to 1 Character with a cost of 3 or less to the owner's hand",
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
  rulings: ['QA-ST03 Q49: this Character or another of yours may be returned'],
};
