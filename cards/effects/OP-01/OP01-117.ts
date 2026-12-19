import type { CardScript } from '../../src/dsl.ts';

/** OP01-117 Sheep's Horn. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g5.md). */
export const OP01_117: CardScript = {
  cardId: 'OP01-117',
  textHash: '000f69360ba41d',
  verified: {
    source:
      'cards/overrides/OP01-117.json (Limitless OP-01 text page, official card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label: "DON!! -1: rest up to 1 of your opponent's Characters with a cost of 6 or less",
      kind: 'activate',
      when: 'main',
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 6 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
