import type { CardScript } from '../../src/dsl.ts';

/** OP07-006 Sterry. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_006: CardScript = {
  cardId: 'OP07-006',
  textHash: '014be751edaf40',
  verified: {
    source: 'cards/overrides/OP07-006.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'You may give your 1 active Leader -5000 power during this turn: draw 1 card and trash 1 card from your hand',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          power: {
            target: {
              from: 'leader',
              owner: 'you',
              filter: {
                state: 'active',
              },
              pick: {
                exactly: 1,
              },
            },
            amount: -5000,
            duration: 'thisTurn',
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
  rulings: [
    'Reading (G62, M6b-Q79; as EB03-006): the cost needs an active Leader; the trashed card may be the card just drawn; the draw and the trash are one sequence after the cost',
  ],
};
