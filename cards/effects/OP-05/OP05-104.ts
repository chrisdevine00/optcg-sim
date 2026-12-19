import type { CardScript } from '../../src/dsl.ts';

/** OP05-104 Conis. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_104: CardScript = {
  cardId: 'OP05-104',
  textHash: '12024164dda674',
  verified: {
    source: 'cards/overrides/OP05-104.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Place 1 of your Stages at the bottom of your deck: draw 1 card and trash 1 card from your hand',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          move: {
            from: 'stage',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
          to: {
            zone: 'deck',
            position: 'bottom',
          },
        },
      ],
      effect: [
        {
          do: {
            draw: 1,
          },
        },
        {
          do: {
            trashFromHand: {
              from: 'hand',
              owner: 'you',
              pick: {
                exactly: 1,
              },
            },
          },
        },
      ],
    },
  ],
};
