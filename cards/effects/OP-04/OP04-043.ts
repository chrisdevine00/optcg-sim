import type { CardScript } from '../../src/dsl.ts';

/** OP04-043 Ulti. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_043: CardScript = {
  cardId: 'OP04-043',
  textHash: '0e03fd6422db3f',
  verified: {
    source:
      'cards/overrides/OP04-043.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "[DON!! x1] [When Attacking] Return up to 1 Character with a cost of 2 or less to the owner's hand or the bottom of their deck",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      effect: [
        {
          do: {
            select: {
              from: 'characters',
              owner: 'any',
              filter: {
                cost: {
                  lte: 2,
                },
              },
              pick: {
                upTo: 1,
              },
              bind: 'target',
            },
          },
        },
        {
          if: {
            exists: {
              from: 'characters',
              owner: 'any',
              filter: {
                ref: 'target',
              },
            },
          },
          then: [
            {
              chooseOne: [
                [
                  {
                    do: {
                      move: {
                        what: {
                          from: 'characters',
                          owner: 'any',
                          filter: {
                            ref: 'target',
                          },
                        },
                        to: {
                          zone: 'hand',
                        },
                      },
                    },
                  },
                ],
                [
                  {
                    do: {
                      move: {
                        what: {
                          from: 'characters',
                          owner: 'any',
                          filter: {
                            ref: 'target',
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
              ],
              labels: [
                "Return it to the owner's hand.",
                "Place it at the bottom of the owner's deck.",
              ],
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP04 Q31: your own Character may be chosen',
    'QA-OP04 Q32: the player who activated the effect chooses hand or deck bottom',
  ],
};
