import type { CardScript } from '../../src/dsl.ts';

/** OP07-054 Marguerite. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_054: CardScript = {
  cardId: 'OP07-054',
  textHash: '1d208cf3d4c7bb',
  verified: {
    source: 'cards/overrides/OP07-054.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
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
