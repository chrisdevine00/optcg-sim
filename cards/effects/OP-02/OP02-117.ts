import type { CardScript } from '../../src/dsl.ts';

/** OP02-117 Ice Age. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g5.md). */
export const OP02_117: CardScript = {
  cardId: 'OP02-117',
  textHash: '0f84b1c329cc91',
  verified: {
    source:
      'cards/overrides/OP02-117.json (official OP-02 card list and Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label: "Give up to 1 of your opponent's Characters -5 cost during this turn",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            cost: {
              target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
              amount: -5,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "K.O. up to 1 of your opponent's Characters with a cost of 3 or less",
      kind: 'trigger',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 3 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
