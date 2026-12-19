import type { CardScript } from '../../src/dsl.ts';

/** EB01-028 Gum-Gum Champion Rifle. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_028: CardScript = {
  cardId: 'EB01-028',
  textHash: '0083b3429b5747',
  verified: {
    source: 'cards/overrides/EB01-028.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'If your Leader is {Impel Down}: up to 1 Leader or Character gains +2000 power during this battle; then your opponent returns 1 of their active Characters to the hand',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          if: {
            leader: {
              type: 'Impel Down',
            },
          },
          then: [
            {
              do: {
                power: {
                  target: {
                    from: ['leader', 'characters'],
                    owner: 'you',
                    pick: {
                      upTo: 1,
                    },
                  },
                  amount: 2000,
                  duration: 'battle',
                },
              },
            },
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'opponent',
                    filter: {
                      state: 'active',
                    },
                    pick: {
                      exactly: 1,
                    },
                    chooser: 'opponent',
                  },
                  to: {
                    zone: 'hand',
                  },
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: "Return up to 1 Character with a cost of 3 or less to the bottom of the owner's deck",
      kind: 'trigger',
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'any',
                filter: {
                  cost: {
                    lte: 3,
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
    },
  ],
  rulings: [
    'QA-EB01 EB01-028 Q10: the opponent chooses the Character',
    'QA-EB01 EB01-028 Q11: with a non-{Impel Down} Leader nothing happens',
  ],
};
