import type { CardScript } from '../../src/dsl.ts';

/** OP01-083 Mr.1(Daz.Bonez). Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g4.md). */
export const OP01_083: CardScript = {
  cardId: 'OP01-083',
  textHash: '07b032f7841e1e',
  verified: {
    source: 'cards/overrides/OP01-083.json (Limitless OP-01 text page and card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'event-boost',
      label:
        '[DON!! x1] [Your Turn] If your Leader has the "Baroque Works" type, +1000 power for every 2 Events in your trash',
      kind: 'permanent',
      conditions: [
        {
          donGiven: 1,
        },
        {
          yourTurn: true,
        },
        {
          leader: {
            type: 'Baroque Works',
          },
        },
      ],
      apply: [
        {
          power: {
            target: {
              from: 'self',
              owner: 'you',
            },
            amount: {
              mul: [
                {
                  div: [
                    {
                      count: {
                        from: 'trash',
                        owner: 'you',
                        filter: {
                          category: ['Event'],
                        },
                      },
                    },
                    2,
                  ],
                },
                1000,
              ],
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading R3: the DON!! x1 and your-turn gates make the permanent act on your turn only; 1000 for each full pair of Events (an odd one does not count), read live',
  ],
};
