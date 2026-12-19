import type { CardScript } from '../../src/dsl.ts';

/** EB01-023 Edward Weevil. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_023: CardScript = {
  cardId: 'EB01-023',
  textHash: '1b10e3735c4321',
  verified: {
    source: 'cards/overrides/EB01-023.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Draw 1 card',
      kind: 'auto',
      when: ['onPlay'],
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
