import type { CardScript } from '../../src/dsl.ts';

/** OP08-096 People's Dreams Don't Ever End!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_096: CardScript = {
  cardId: 'OP08-096',
  textHash: '03e99cdc5fe5a0',
  verified: {
    source: 'cards/overrides/OP08-096.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label:
        'Trash 1 card from the top of your deck. If its cost is 6 or more, up to 1 of your Leader or Character cards gains +5000 power during this battle',
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            reveal: {
              from: 'deckTop',
              n: 1,
              bind: 'top',
            },
          },
        },
        {
          do: {
            mill: {
              player: 'you',
              n: 1,
            },
          },
        },
        {
          if: {
            ref: 'top',
            matches: {
              cost: {
                gte: 6,
              },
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
                  amount: 5000,
                  duration: 'battle',
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Play up to 1 black Character with a cost of 3 or less from your trash',
      kind: 'trigger',
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'trash',
                owner: 'you',
                filter: {
                  all: [
                    {
                      category: ['Character'],
                    },
                    {
                      color: 'Black',
                    },
                    {
                      cost: {
                        lte: 3,
                      },
                    },
                  ],
                },
                pick: {
                  upTo: 1,
                },
              },
            },
          },
        },
      ],
    },
  ],
};
