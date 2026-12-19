import type { CardScript } from '../../src/dsl.ts';

/** OP02-118 Yasakani Sacred Jewel. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g5.md). */
export const OP02_118: CardScript = {
  cardId: 'OP02-118',
  textHash: '1a412c630e02be',
  verified: {
    source:
      'cards/overrides/OP02-118.json (official OP-02 card list and Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'counter',
      label:
        "You may trash 1 card from your hand: the selected Character cannot be K.O.'d during this battle",
      kind: 'activate',
      when: 'counter',
      costOptional: true,
      cost: [{ trash: { from: 'hand', owner: 'you', pick: { exactly: 1 } } }],
      effect: [
        {
          do: {
            restrict: {
              target: { from: 'characters', owner: 'you', pick: { upTo: 1 } },
              what: 'cannotBeKOd',
              duration: 'battle',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "K.O. up to 1 of your opponent's Stages with a cost of 3 or less",
      kind: 'trigger',
      effect: [
        {
          do: {
            ko: {
              from: 'stage',
              owner: 'opponent',
              filter: { cost: { lte: 3 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "R16: the selected Character cannot be K.O.'d by battle or by effects for this battle (the plain cannotBeKOd)",
  ],
};
