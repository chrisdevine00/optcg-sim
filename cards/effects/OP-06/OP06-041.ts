import type { CardScript } from '../../src/dsl.ts';

/** OP06-041 The Ark Noah. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_041: CardScript = {
  cardId: 'OP06-041',
  textHash: '0e808ce0ca26b7',
  verified: {
    source: 'cards/overrides/OP06-041.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: "Rest all of your opponent's Characters",
      kind: 'auto',
      when: ['onPlay'],
      effect: [{ do: { rest: { from: 'characters', owner: 'opponent' } } }],
    },
    {
      id: 'trigger',
      label: 'Play this card',
      kind: 'trigger',
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    },
  ],
};
