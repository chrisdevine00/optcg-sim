import type { CardScript } from '../../src/dsl.ts';

/** OP03-067 Peepley Lulu. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_067: CardScript = {
  cardId: 'OP03-067',
  textHash: '01e13d7db85359',
  verified: {
    source:
      'cards/overrides/OP03-067.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'attack',
      label:
        '[DON!! x1] If your Leader has the {Galley-La Company} type, add up to 1 DON!! from your DON!! deck and rest it',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          if: { leader: { type: 'Galley-La Company' } },
          then: [{ do: { addDon: [{ n: 1, state: 'rested', upTo: true }] } }],
        },
      ],
    },
  ],
};
