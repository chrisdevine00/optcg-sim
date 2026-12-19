import type { CardScript } from '../../src/dsl.ts';

/** OP01-058 Punk Gibson. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g3.md). */
export const OP01_058: CardScript = {
  cardId: 'OP01-058',
  textHash: '00a83f909e62c1',
  verified: {
    source: 'cards/overrides/OP01-058.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'counter',
      label:
        "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then, rest up to 1 of your opponent's Characters with a cost of 4 or less",
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
              amount: 4000,
              duration: 'battle',
            },
          },
        },
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 4 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "[Trigger] Rest up to 1 of your opponent's Characters",
      kind: 'trigger',
      effect: [{ do: { rest: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } } } }],
    },
  ],
  rulings: ['reading: "Then" is independent of the power step (OP11-039)'],
};
