import type { CardScript } from '../../src/dsl.ts';

/** OP06-093 Perona. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_093: CardScript = {
  cardId: 'OP06-093',
  textHash: '1c1ef3beeb5777',
  verified: {
    source: 'cards/overrides/OP06-093.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'If your opponent has 5 or more cards in hand, choose one: they trash 1 card from hand; or -3 cost on up to 1 opponent Character',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            cmp: [
              {
                hand: 'opponent',
              },
              '>=',
              5,
            ],
          },
          then: [
            {
              chooseOne: [
                [
                  {
                    do: {
                      trashFromHand: {
                        from: 'hand',
                        owner: 'opponent',
                        chooser: 'opponent',
                        pick: {
                          exactly: 1,
                        },
                      },
                    },
                  },
                ],
                [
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
                        amount: -3,
                        duration: 'thisTurn',
                      },
                    },
                  },
                ],
              ],
              labels: [
                'Your opponent trashes 1 card from their hand',
                "Give up to 1 of your opponent's Characters -3 cost during this turn",
              ],
            },
          ],
        },
      ],
    },
  ],
};
