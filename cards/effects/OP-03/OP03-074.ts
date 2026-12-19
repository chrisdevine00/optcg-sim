import type { CardScript } from '../../src/dsl.ts';

/** OP03-074 Top Knot. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g4.md). */
export const OP03_074: CardScript = {
  cardId: 'OP03-074',
  textHash: '091276816601cf',
  verified: {
    source: 'cards/overrides/OP03-074.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        "[Main] DON!! -2: Place up to 1 of your opponent's Characters with a cost of 4 or less at the bottom of the owner's deck",
      kind: 'activate',
      when: 'main',
      cost: [
        {
          donMinus: 2,
        },
      ],
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'opponent',
                filter: {
                  cost: {
                    lte: 4,
                  },
                },
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'deck',
                position: 'bottom',
              },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: "Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [
        {
          do: {
            activate: {
              ability: 'main',
              of: 'self',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'data fix (audit section 5): the official list prints DON!! -2 (upstream had -1); verified against the cached official list',
    "reading: the Character goes to the bottom of its owner's (the opponent's) deck",
  ],
};
