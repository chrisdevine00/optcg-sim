import type { CardScript } from '../../src/dsl.ts';

/** OP02-119 Meteor Volcano. Scripted from the verified text in cards/data (docs/research/OP-02-scripting-g5.md). */
export const OP02_119: CardScript = {
  cardId: 'OP02-119',
  textHash: '0e72f4706b6329',
  verified: {
    source:
      'cards/overrides/OP02-119.json (official OP-02 card list and Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label: "K.O. up to 1 of your opponent's Characters with a cost of 1 or less",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 1 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Draw 2 cards and trash 1 card from your hand',
      kind: 'trigger',
      effect: [
        { do: { draw: 2 } },
        { do: { trashFromHand: { from: 'hand', owner: 'you', pick: { exactly: 1 } } } },
      ],
    },
  ],
};
