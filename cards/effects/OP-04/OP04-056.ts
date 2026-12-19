import type { CardScript } from '../../src/dsl.ts';

/** OP04-056 Gum-Gum Red Roc. */
export const OP04_056: CardScript = {
  cardId: 'OP04-056',
  textHash: '1d3d91d5c507fe',
  verified: {
    source: 'cards/overrides/OP04-056.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label: "Place up to 1 Character at the bottom of the owner's deck",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            move: {
              what: { from: 'characters', owner: 'any', pick: { upTo: 1 } },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "Place up to 1 Character with a cost of 4 or less at the bottom of the owner's deck",
      kind: 'trigger',
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: { cost: { lte: 4 } },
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
