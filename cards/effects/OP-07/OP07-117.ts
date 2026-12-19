import type { CardScript } from '../../src/dsl.ts';

/** OP07-117 Egghead. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_117: CardScript = {
  cardId: 'OP07-117',
  textHash: '0ad4f68e45b96e',
  verified: {
    source: 'cards/overrides/OP07-117.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'end-turn',
      kind: 'auto',
      when: ['endOfYourTurn'],
      label:
        'If you have 3 or less Life cards, set up to 1 of your {Egghead} Characters with cost 5 or less as active',
      effect: [
        {
          if: {
            cmp: [
              {
                life: 'you',
              },
              '<=',
              3,
            ],
          },
          then: [
            {
              do: {
                setActive: {
                  from: 'characters',
                  owner: 'you',
                  filter: {
                    all: [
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
          ],
        },
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'Play this card',
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'self',
                owner: 'you',
              },
            },
          },
        },
      ],
    },
  ],
};
