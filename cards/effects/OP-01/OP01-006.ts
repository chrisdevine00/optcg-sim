import type { CardScript } from '../../src/dsl.ts';

/** OP01-006 Otama. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_006: CardScript = {
  cardId: 'OP01-006',
  textHash: '075a55eabd01e8',
  verified: {
    source: 'cards/overrides/OP01-006.json (Limitless OP-01 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: "[On Play] Give up to 1 of your opponent's Characters -2000 power during this turn",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -2000,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
};
