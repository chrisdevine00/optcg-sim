import type { CardScript } from '../../src/dsl.ts';

/** OP05-109 Pagaya. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_109: CardScript = {
  cardId: 'OP05-109',
  textHash: '1d66234bee25ff',
  verified: {
    source: 'cards/overrides/OP05-109.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'trigger-watch',
      label: 'When a [Trigger] activates, draw 2 cards and trash 2 cards from your hand',
      kind: 'auto',
      when: [
        {
          event: 'triggerActivated',
          by: 'any',
        },
      ],
      oncePerTurn: true,
      effect: [
        {
          do: {
            draw: 2,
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
  ],
};
