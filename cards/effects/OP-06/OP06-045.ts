import type { CardScript } from '../../src/dsl.ts';

/** OP06-045 Kuzan. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_045: CardScript = {
  cardId: 'OP06-045',
  textHash: '023cb20065fd6c',
  verified: {
    source: 'cards/overrides/OP06-045.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Draw 2 cards and place 2 cards from your hand at the bottom of your deck in any order',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        { do: { draw: 2 } },
        {
          do: {
            move: {
              what: { from: 'hand', owner: 'you', pick: { exactly: 2 } },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
      ],
    },
  ],
};
