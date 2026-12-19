import type { CardScript } from '../../src/dsl.ts';

/** OP03-070 Monkey.D.Luffy. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g4.md). */
export const OP03_070: CardScript = {
  cardId: 'OP03-070',
  textHash: '0ddef9d05d24f0',
  verified: {
    source: 'cards/overrides/OP03-070.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        '[On Play] DON!! -1, you may trash 1 Character card with a cost of 5 from your hand: This Character gains [Rush] during this turn',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          donMinus: 1,
        },
        {
          trash: {
            from: 'hand',
            owner: 'you',
            filter: {
              all: [
                {
                  category: ['Character'],
                },
                {
                  cost: {
                    eq: 5,
                  },
                },
              ],
            },
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            grant: {
              target: {
                from: 'self',
                owner: 'you',
              },
              keyword: 'Rush',
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP03 Q29: the trashed Character card must have a cost of exactly 5 (a cost of 4 or less cannot pay it)',
    'reading: DON!! -1 and the hand trash are paid together as one optional cost (as OP06-062, whose text has the same "DON!! -1 (reminder) You may trash ...:" shape); declining pays nothing and gives no [Rush]',
  ],
};
