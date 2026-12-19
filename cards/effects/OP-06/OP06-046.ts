import type { CardScript } from '../../src/dsl.ts';

/** OP06-046 Sakazuki. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_046: CardScript = {
  cardId: 'OP06-046',
  textHash: '1a421614114799',
  verified: {
    source: 'cards/overrides/OP06-046.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: "Place up to 1 Character with a cost of 2 or less at the bottom of the owner's deck",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: { cost: { lte: 2 } },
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
