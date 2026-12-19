import type { CardScript } from '../../src/dsl.ts';

/** ST03-015 Sables. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST03_015: CardScript = {
  cardId: 'ST03-015',
  textHash: '0ef75efd884318',
  verified: {
    source: 'cards/overrides/ST03-015.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label: "Return up to 1 Character with a cost of 7 or less to the owner's hand",
      kind: 'activate',
      when: 'main',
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
    {
      id: 'trigger',
      label: "Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [
        {
          do: {
            activate: {
              ability: 'main',
              of: 'self',
            },
          },
        },
      ],
    },
  ],
  rulings: ['QA-ST03 Q50: your own Character may be returned'],
};
