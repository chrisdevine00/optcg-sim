import type { CardScript } from '../../src/dsl.ts';

/** OP06-038 The Billion-fold World Trichiliocosm. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_038: CardScript = {
  cardId: 'OP06-038',
  textHash: '1b184138d9430a',
  verified: {
    source: 'cards/overrides/OP06-038.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Up to 1 Leader or Character gains +2000 power during this battle; with 8 or more rested cards, +2000 more',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            select: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 }, bind: 'R' },
          },
        },
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', filter: { ref: 'R' } },
              amount: 2000,
              duration: 'battle',
            },
          },
        },
        {
          if: {
            cmp: [
              {
                sum: [
                  { count: { from: 'field', owner: 'you', filter: { state: 'rested' } } },
                  { donOnField: 'you', state: 'rested' },
                ],
              },
              '>=',
              8,
            ],
          },
          then: [
            {
              do: {
                power: {
                  target: { from: ['leader', 'characters'], owner: 'you', filter: { ref: 'R' } },
                  amount: 2000,
                  duration: 'battle',
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: "K.O. up to 1 of your opponent's rested Characters with a cost of 3 or less",
      kind: 'trigger',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { all: [{ state: 'rested' }, { cost: { lte: 3 } }] },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP06 Q16: the DON!! rested to pay for this Event count among the rested cards; Q17: DON!! cards given to a Leader or Character do not count (rested cards = rested Leader, Characters, Stage and cost-area DON!!, as OP12-118); the second +2000 goes to the same card ("that card")',
  ],
};
