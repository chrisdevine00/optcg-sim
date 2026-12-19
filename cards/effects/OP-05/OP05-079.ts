import type { CardScript } from '../../src/dsl.ts';

/** OP05-079 Viola. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_079: CardScript = {
  cardId: 'OP05-079',
  textHash: '0af8e77040c9cc',
  verified: {
    source: 'cards/overrides/OP05-079.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Your opponent places 3 cards from their trash at the bottom of their deck in any order',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            move: {
              what: { from: 'trash', owner: 'opponent', chooser: 'opponent', pick: { exactly: 3 } },
              to: { zone: 'deck', position: 'bottom' },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP05 Q28: the opponent chooses the cards (and their order); with fewer than 3 in the trash they place all of them',
  ],
};
