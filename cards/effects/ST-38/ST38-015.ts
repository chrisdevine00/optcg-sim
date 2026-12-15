import type { CardScript } from '../../src/dsl.ts';

/** ST38-015 Don't Be So Full of Yourself. Fish Bait.. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST38_015: CardScript = {
  cardId: 'ST38-015',
  textHash: '003ccb7d1969f0',
  verified: {
    source: 'cards/overrides/ST38-015.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'main',
      label:
        "If your Leader's type includes \"Baroque Works\", return up to 1 Character with a cost of 2 or less to the owner's hand or place it at the bottom of the owner's deck",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          if: {
            leader: {
              typeIncludes: 'Baroque Works',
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
                            cost: {
                              lte: 2,
                            },
                          },
                          pick: {
                            upTo: 1,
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
                            cost: {
                              lte: 2,
                            },
                          },
                          pick: {
                            upTo: 1,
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
                "Return up to 1 Character with a cost of 2 or less to the owner's hand",
                "Place up to 1 Character with a cost of 2 or less at the bottom of the owner's deck",
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'counter',
      label: 'Your Leader gains +3000 power during this battle',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            power: {
              target: {
                from: 'leader',
                owner: 'you',
              },
              amount: 3000,
              duration: 'battle',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    "reading (as OP11-050): the player picks hand or deck first, then the Character; either player's Character",
  ],
};
