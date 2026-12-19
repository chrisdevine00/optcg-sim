import type { CardScript } from '../../src/dsl.ts';

/** OP05-054 Monkey.D.Garp. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_054: CardScript = {
  cardId: 'OP05-054',
  textHash: '023cb20065fd6c',
  verified: {
    source: 'cards/overrides/OP05-054.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Draw 2 cards and place 2 cards from your hand at the bottom of your deck in any order',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            draw: 2,
          },
        },
        {
          do: {
            move: {
              what: {
                from: 'hand',
                owner: 'you',
                pick: {
                  exactly: 2,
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
  ],
};
