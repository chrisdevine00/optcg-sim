import type { CardScript } from '../../src/dsl.ts';

/** OP02-091 Venom Road. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g4.md). */
export const OP02_091: CardScript = {
  cardId: 'OP02-091',
  textHash: '09d4ef105de137',
  verified: {
    source:
      'cards/overrides/OP02-091.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      kind: 'activate',
      when: 'main',
      label: 'Add up to 1 DON!! from your DON!! deck and set it as active',
      effect: [{ do: { addDon: [{ n: 1, state: 'active', upTo: true }] } }],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      label:
        'If your opponent has 6 or more DON!!, your opponent returns 1 DON!! from their field to their DON!! deck',
      effect: [
        {
          if: { cmp: [{ donOnField: 'opponent' }, '>=', 6] },
          then: [{ do: { returnDon: { n: 1, player: 'opponent' } } }],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP02 Q69: a DON!! given to a Leader or Character may be returned',
    'QA-OP02 Q70: the opponent chooses which DON!! to return',
  ],
};
