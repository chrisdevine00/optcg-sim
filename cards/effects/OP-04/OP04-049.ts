import type { CardScript } from '../../src/dsl.ts';

/** OP04-049 Jack. */
export const OP04_049: CardScript = {
  cardId: 'OP04-049',
  textHash: '0d84570eb9410b',
  verified: {
    source: 'cards/overrides/OP04-049.json (card text in cards/data, Limitless page cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-ko',
      label: 'Draw 1 card',
      kind: 'auto',
      when: ['onKO'],
      effect: [{ do: { draw: 1 } }],
    },
  ],
};
