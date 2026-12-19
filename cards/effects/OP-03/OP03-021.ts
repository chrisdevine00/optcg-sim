import type { CardScript } from '../../src/dsl.ts';

/** OP03-021 Kuro. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g1.md). */
export const OP03_021: CardScript = {
  cardId: 'OP03-021',
  textHash: '0774a635a3cf35',
  verified: {
    source:
      'cards/overrides/OP03-021.json (official OP-03 card list cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "Rest 3 DON!! and 2 of your {East Blue} Characters: set this Leader as active, and rest up to 1 of your opponent's Characters with a cost of 5 or less",
      kind: 'activate',
      when: 'activateMain',
      cost: [
        { restDon: 3 },
        {
          rest: {
            from: 'characters',
            owner: 'you',
            filter: { type: 'East Blue' },
            pick: { exactly: 2 },
          },
        },
      ],
      effect: [
        { do: { setActive: { from: 'leader', owner: 'you' } } },
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 5 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: the two {East Blue} Characters are active ones rested as a cost; the Leader is set active even when it already is; the rest is "up to 1"',
  ],
};
