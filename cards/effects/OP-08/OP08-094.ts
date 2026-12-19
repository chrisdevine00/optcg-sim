import type { CardScript } from '../../src/dsl.ts';

/** OP08-094 Imperial Flame. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_094: CardScript = {
  cardId: 'OP08-094',
  textHash: '01a7103c1e0da6',
  verified: {
    source: 'cards/overrides/OP08-094.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "You may place 3 cards from your trash at the bottom of your deck in any order: K.O. up to 1 of your opponent's Characters with a cost of 2 or less",
      kind: 'activate',
      when: ['main', 'counter'],
      cost: [
        {
          move: {
            from: 'trash',
            owner: 'you',
            pick: {
              exactly: 3,
            },
          },
          to: {
            zone: 'deck',
            position: 'bottom',
          },
        },
      ],
      costOptional: true,
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 2,
                },
              },
              pick: {
                upTo: 1,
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
};
