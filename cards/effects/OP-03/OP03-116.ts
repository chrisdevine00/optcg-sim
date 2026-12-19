import type { CardScript } from '../../src/dsl.ts';

/** OP03-116 Shirahoshi. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_116: CardScript = {
  cardId: 'OP03-116',
  textHash: '1e5642f5b838d2',
  verified: {
    source:
      'cards/overrides/OP03-116.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label: 'Draw 3 cards and trash 2 cards from your hand',
      effect: [
        {
          do: {
            draw: 3,
          },
        },
        {
          do: {
            trashFromHand: {
              from: 'hand',
              owner: 'you',
              pick: {
                exactly: 2,
              },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'Play this card',
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'self',
                owner: 'you',
              },
            },
          },
        },
      ],
    },
  ],
};
