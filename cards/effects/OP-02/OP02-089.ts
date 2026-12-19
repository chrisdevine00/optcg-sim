import type { CardScript } from '../../src/dsl.ts';

/** OP02-089 Judgment of Hell. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g4.md). */
export const OP02_089: CardScript = {
  cardId: 'OP02-089',
  textHash: '0cc71aa1227be9',
  verified: {
    source:
      'cards/overrides/OP02-089.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'counter',
      kind: 'activate',
      when: 'counter',
      costOptional: true,
      cost: [{ donMinus: 1 }],
      label:
        "DON!! -1: give up to a total of 2 of your opponent's Leader or Character cards -3000 power during this turn",
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'opponent', pick: { upTo: 2 } },
              amount: -3000,
              duration: 'thisTurn',
            },
          },
        },
      ],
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
    'QA-OP02 Q62: 1 Leader and 1 Character may be chosen',
    'QA-OP02 Q63: 2 Characters may be chosen',
    'QA-OP02 Q64: one Character cannot be chosen twice (-6000): the pick is of distinct cards',
    'QA-OP02 Q65: a DON!! given to a Leader or Character may be returned',
    'QA-OP02 Q66: the opponent chooses which DON!! to return',
  ],
};
