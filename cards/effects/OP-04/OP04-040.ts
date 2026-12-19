import type { CardScript } from '../../src/dsl.ts';

/** OP04-040. Scripted from the verified text in cards/data (docs/research/OP-04-scripting-g1.md). */
export const OP04_040: CardScript = {
  cardId: 'OP04-040',
  textHash: '0e235ea6c91e60',
  verified: {
    source: 'cards/overrides/OP04-040.json (official OP-04 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        '[DON!! x1] [When Attacking] If you have 4 or less cards in Life and hand, draw 1 card (or, with a Character of cost 8 or more, you may add the top card of your deck to Life instead)',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [{ donGiven: 1 }],
      effect: [
        {
          if: { cmp: [{ sum: [{ life: 'you' }, { hand: 'you' }] }, '<=', 4] },
          then: [
            {
              if: { exists: { from: 'characters', owner: 'you', filter: { cost: { gte: 8 } } } },
              then: [
                {
                  chooseOne: [
                    [{ do: { draw: 1 } }],
                    [
                      {
                        do: {
                          move: {
                            what: { from: 'deckTop', owner: 'you', pick: { upTo: 1 } },
                            to: { zone: 'life', position: 'top' },
                          },
                        },
                      },
                    ],
                  ],
                  labels: [
                    'Draw 1 card',
                    'Add up to 1 card from the top of your deck to the top of your Life cards instead',
                  ],
                },
              ],
              else: [{ do: { draw: 1 } }],
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP04 Q30: with a cost 8 Character the draw may be taken instead of the Life card',
    'R3: both parts are read at resolution; choosing the Life card with an empty deck adds nothing and draws nothing',
  ],
};
