import type { CardScript } from '../../src/dsl.ts';

/** OP07-094 Shave. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_094: CardScript = {
  cardId: 'OP07-094',
  textHash: '1016020f1edf65',
  verified: {
    source: 'cards/overrides/OP07-094.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      kind: 'activate',
      when: 'counter',
      label:
        'Up to 1 Leader or Character gains +2000 power during this battle; with 10+ cards in trash, return up to 1 of your {CP} Characters to the hand',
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
              amount: 2000,
              duration: 'battle',
            },
          },
        },
        {
          if: {
            cmp: [
              {
                trash: 'you',
              },
              '>=',
              10,
            ],
          },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'you',
                    filter: {
                      typeIncludes: 'CP',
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
        },
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      label: "Return up to 1 of your Characters to the owner's hand",
      effect: [
        {
          do: {
            move: {
              what: {
                from: 'characters',
                owner: 'you',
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
    },
  ],
  rulings: [
    'reading (QA-OP07 Q25): the Event itself counts toward the 10 cards in the trash when the [Counter] resolves',
  ],
};
