import type { CardScript } from '../../src/dsl.ts';

/** OP02-087 Minotaur. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g4.md). */
export const OP02_087: CardScript = {
  cardId: 'OP02-087',
  textHash: '10361200fd4ba6',
  verified: {
    source:
      'cards/overrides/OP02-087.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  keywords: ['Double Attack'],
  abilities: [
    {
      id: 'on-ko',
      kind: 'auto',
      when: ['onKO'],
      label:
        'If your Leader has the {Impel Down} type, add up to 1 DON!! from your DON!! deck and rest it',
      effect: [
        {
          if: { leader: { type: 'Impel Down' } },
          then: [{ do: { addDon: [{ n: 1, state: 'rested', upTo: true }] } }],
        },
      ],
    },
  ],
};
