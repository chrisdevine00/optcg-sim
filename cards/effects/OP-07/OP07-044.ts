import type { CardScript } from '../../src/dsl.ts';

/** OP07-044 Dracule Mihawk. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_044: CardScript = {
  cardId: 'OP07-044',
  textHash: '1b10e3735c4321',
  verified: {
    source: 'cards/overrides/OP07-044.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label: 'Draw 1 card',
      effect: [
        {
          do: {
            draw: 1,
          },
        },
      ],
    },
  ],
};
