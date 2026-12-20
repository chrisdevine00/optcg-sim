import type { CardScript } from '../../src/dsl.ts';

/** ST09-002 Uzuki Tempura. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g5.md). */
export const ST09_002: CardScript = {
  cardId: 'ST09-002',
  textHash: '055d57b040e10c',
  verified: {
    source:
      'cards/overrides/ST09-002.json (official card list and Limitless, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'trigger',
      label:
        "Rest up to 1 of your opponent's Characters with a cost of 2 or less and add this card to your hand",
      kind: 'trigger',
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 2 } },
              pick: { upTo: 1 },
            },
          },
        },
        {
          do: {
            move: {
              what: { from: 'self', owner: 'you', pick: { exactly: 1 } },
              to: { zone: 'hand' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-ST09 Q2: the card is always added to the hand (not optional); as OP12-109 the add is not conditioned on the rest',
  ],
};
