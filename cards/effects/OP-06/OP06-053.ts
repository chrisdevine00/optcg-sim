import type { CardScript } from '../../src/dsl.ts';

/** OP06-053 Jaguar.D.Saul. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_053: CardScript = {
  cardId: 'OP06-053',
  textHash: '08a3ae5a515d59',
  verified: {
    source: 'cards/overrides/OP06-053.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-ko',
      label: "Place up to 1 Character with a cost of 2 or less at the bottom of the owner's deck",
      kind: 'auto',
      when: ['onKO'],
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
