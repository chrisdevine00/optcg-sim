import type { CardScript } from '../../src/dsl.ts';

/** OP04-045 King. */
export const OP04_045: CardScript = {
  cardId: 'OP04-045',
  textHash: '1b10e3735c4321',
  verified: {
    source: 'cards/overrides/OP04-045.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Draw 1 card',
      kind: 'auto',
      when: ['onPlay'],
      effect: [{ do: { draw: 1 } }],
    },
  ],
};
