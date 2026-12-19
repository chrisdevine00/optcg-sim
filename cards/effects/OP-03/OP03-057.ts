import type { CardScript } from '../../src/dsl.ts';

/** OP03-057 Three Thousand Worlds. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_057: CardScript = {
  cardId: 'OP03-057',
  textHash: '0b7c35080231fa',
  verified: {
    source:
      'cards/overrides/OP03-057.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label: "Place up to 1 Character with a cost of 5 or less at the bottom of the owner's deck",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: { cost: { lte: 5 } },
                pick: { upTo: 1 },
              },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "Place up to 1 Character with a cost of 3 or less at the bottom of the owner's deck",
      kind: 'trigger',
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: { cost: { lte: 3 } },
                pick: { upTo: 1 },
              },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
      ],
    },
  ],
};
