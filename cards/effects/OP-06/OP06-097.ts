import type { CardScript } from '../../src/dsl.ts';

/** OP06-097 Negative Hollow. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_097: CardScript = {
  cardId: 'OP06-097',
  textHash: '16c0d2969f5fc7',
  verified: {
    source: 'cards/overrides/OP06-097.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label: "Trash 1 card from your opponent's hand",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            trashFromHand: {
              from: 'hand',
              owner: 'opponent',
              chooser: 'you',
              blind: true,
              pick: {
                exactly: 1,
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
