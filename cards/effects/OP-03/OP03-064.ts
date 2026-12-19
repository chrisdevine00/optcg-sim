import type { CardScript } from '../../src/dsl.ts';

/** OP03-064 Tilestone. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_064: CardScript = {
  cardId: 'OP03-064',
  textHash: '102fb6b568cfa6',
  verified: {
    source:
      'cards/overrides/OP03-064.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-ko',
      label:
        'If your Leader has the {Galley-La Company} type, add up to 1 DON!! from your DON!! deck and rest it',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          if: { leader: { type: 'Galley-La Company' } },
          then: [{ do: { addDon: [{ n: 1, state: 'rested', upTo: true }] } }],
        },
      ],
    },
  ],
};
