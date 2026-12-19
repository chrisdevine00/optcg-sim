import type { CardScript } from '../../src/dsl.ts';

/** OP03-068 Minozebra. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_068: CardScript = {
  cardId: 'OP03-068',
  textHash: '0cb6db35b8097e',
  verified: {
    source:
      'cards/overrides/OP03-068.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Banish'],
  abilities: [
    {
      id: 'on-ko',
      label:
        'If your Leader has the {Impel Down} type, add up to 1 DON!! from your DON!! deck and rest it',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          if: { leader: { type: 'Impel Down' } },
          then: [{ do: { addDon: [{ n: 1, state: 'rested', upTo: true }] } }],
        },
      ],
    },
  ],
};
