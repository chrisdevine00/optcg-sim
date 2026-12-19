import type { CardScript } from '../../src/dsl.ts';

/** OP03-036 Out-of-the-Bag. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g2.md). */
export const OP03_036: CardScript = {
  cardId: 'OP03-036',
  textHash: '01992a040b534a',
  verified: {
    source: 'cards/overrides/OP03-036.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        '[Main] You may rest 1 of your {East Blue} type Characters: set up to 1 of your [Kuro] cards as active',
      kind: 'activate',
      when: 'main',
      costOptional: true,
      cost: [
        {
          rest: {
            from: 'characters',
            owner: 'you',
            filter: { type: 'East Blue' },
            pick: { exactly: 1 },
          },
        },
      ],
      effect: [
        {
          do: {
            setActive: {
              from: ['leader', 'characters'],
              owner: 'you',
              filter: { name: 'Kuro' },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "[Trigger] K.O. up to 1 of your opponent's rested Characters with a cost of 3 or less",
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
    'QA-OP03 Q15: "your [Kuro] cards" means both your Leader [Kuro] and your Character [Kuro] cards',
    'reading: the cost rests an active {East Blue} Character, which may itself be a [Kuro] that is then set active again',
  ],
};
