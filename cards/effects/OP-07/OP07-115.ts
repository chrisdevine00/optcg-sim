import type { CardScript } from '../../src/dsl.ts';

/** OP07-115 I Re-Quasar Helllp!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_115: CardScript = {
  cardId: 'OP07-115',
  textHash: '1d60c94e47d1fe',
  verified: {
    source: 'cards/overrides/OP07-115.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      kind: 'activate',
      when: 'counter',
      label:
        'If you have 2 or less Life cards, up to 1 of your Leader or Character cards gains +3000 power during this battle',
      effect: [
        {
          if: {
            cmp: [
              {
                life: 'you',
              },
              '<=',
              2,
            ],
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
                  amount: 3000,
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
      kind: 'trigger',
      label: 'Play up to 1 of your {Egghead} Characters with cost 5 or less from your trash',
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
                      type: 'Egghead',
                    },
                    {
                      cost: {
                        lte: 5,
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
