import type { CardScript } from '../../src/dsl.ts';

/** OP03-081 Kalifa. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g4.md). */
export const OP03_081: CardScript = {
  cardId: 'OP03-081',
  textHash: '0946c143bbb67a',
  verified: {
    source: 'cards/overrides/OP03-081.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "[On Play] Draw 2 cards and trash 2 cards from your hand. Then, give up to 1 of your opponent's Characters -2 cost during this turn",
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
            trashFromHand: {
              from: 'hand',
              owner: 'you',
              pick: {
                exactly: 2,
              },
            },
          },
        },
        {
          do: {
            cost: {
              target: {
                from: 'characters',
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
              },
              amount: -2,
              duration: 'thisTurn',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'as OP16-089: the draw and the 2-card trash are both mandatory (the trash may take the drawn cards); "Then" only orders the cost reduction after them, and it lasts this turn',
  ],
};
