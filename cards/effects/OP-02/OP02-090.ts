import type { CardScript } from '../../src/dsl.ts';

/** OP02-090 Hydra. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g4.md). */
export const OP02_090: CardScript = {
  cardId: 'OP02-090',
  textHash: '1984fc50b2e529',
  verified: {
    source:
      'cards/overrides/OP02-090.json (Limitless OP-02 text page, cross-check; card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      kind: 'activate',
      when: 'main',
      label: "DON!! -1: give up to 1 of your opponent's Characters -3000 power during this turn",
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            power: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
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
    'QA-OP02 Q67: a DON!! given to a Leader or Character may be returned',
    'QA-OP02 Q68: the opponent chooses which DON!! to return',
  ],
};
