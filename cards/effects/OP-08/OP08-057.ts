import type { CardScript } from '../../src/dsl.ts';

/** OP08-057 King. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_057: CardScript = {
  cardId: 'OP08-057',
  textHash: '14ae538087c478',
  verified: {
    source: 'cards/overrides/OP08-057.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'DON!! -2: choose one: draw 1 with 5 or less cards in hand, or give up to 1 opposing Character -2 cost',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      cost: [{ donMinus: 2 }],
      effect: [
        {
          chooseOne: [
            [{ if: { cmp: [{ hand: 'you' }, '<=', 5] }, then: [{ do: { draw: 1 } }] }],
            [
              {
                do: {
                  cost: {
                    target: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } },
                    amount: -2,
                    duration: 'thisTurn',
                  },
                },
              },
            ],
          ],
          labels: [
            'If you have 5 or less cards in your hand, draw 1 card.',
            "Give up to 1 of your opponent's Characters -2 cost during this turn.",
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading (as OP15-054): the hand condition is checked when the mode resolves; with more than 5 cards the draw mode does nothing',
  ],
};
