import type { CardScript } from '../../src/dsl.ts';

/** OP07-050 Boa Sandersonia. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_050: CardScript = {
  cardId: 'OP07-050',
  textHash: '0be302c60e7263',
  verified: {
    source: 'cards/overrides/OP07-050.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        "If you have 2 or more {Amazon Lily} or {Kuja Pirates} Characters, return up to 1 of your opponent's Characters with a cost of 3 or less to the hand",
      effect: [
        {
          if: {
            cmp: [
              {
                count: {
                  from: 'characters',
                  owner: 'you',
                  filter: {
                    any: [
                      {
                        type: 'Amazon Lily',
                      },
                      {
                        type: 'Kuja Pirates',
                      },
                    ],
                  },
                },
              },
              '>=',
              2,
            ],
          },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'opponent',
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
                    zone: 'hand',
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading (audit R7): the count is Characters on your field only, this card included (the Leader does not count); read when the effect resolves',
  ],
};
