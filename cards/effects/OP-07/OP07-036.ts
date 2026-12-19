import type { CardScript } from '../../src/dsl.ts';

/** OP07-036 Demonic Aura Nine-Sword Style Asura Demon Nine Flash. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_036: CardScript = {
  cardId: 'OP07-036',
  textHash: '08b30149cf93aa',
  verified: {
    source: 'cards/overrides/OP07-036.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        "Up to 1 of your Leader or Character cards gains +3000 power; then you may rest 1 of your Characters with a cost of 3 or more: rest up to 1 of your opponent's Characters with a cost of 5 or less",
      kind: 'activate',
      when: 'main',
      effect: [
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
              amount: 3000,
              duration: 'thisTurn',
            },
          },
        },
        {
          may: [
            {
              do: {
                rest: {
                  from: 'characters',
                  owner: 'you',
                  filter: {
                    cost: {
                      gte: 3,
                    },
                  },
                  pick: {
                    exactly: 1,
                  },
                },
              },
            },
          ],
          label: 'rested',
        },
        {
          ifDid: 'rested',
          then: [
            {
              do: {
                rest: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: {
                    cost: {
                      lte: 5,
                    },
                  },
                  pick: {
                    upTo: 1,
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
      label: "Rest up to 1 of your opponent's Characters with a cost of 4 or less",
      kind: 'trigger',
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 4,
                },
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'Reading: the Character rested for "you may rest 1 of your Characters" is any Character of yours with a current cost of 3 or more (an already rested one cannot be rested again, so it is not a candidate); "If you do" needs the rest to have happened, so with no such Character the second rest does not happen; the +3000 is given first and is not conditional',
  ],
};
