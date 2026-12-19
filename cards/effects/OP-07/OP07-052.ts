import type { CardScript } from '../../src/dsl.ts';

/** OP07-052 Boa Marigold. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_052: CardScript = {
  cardId: 'OP07-052',
  textHash: '1de2fad7f44a1e',
  verified: {
    source: 'cards/overrides/OP07-052.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        "If you have 2 or more {Amazon Lily} or {Kuja Pirates} Characters, place up to 1 Character with a cost of 2 or less at the bottom of its owner's deck",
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
        },
      ],
    },
  ],
  rulings: [
    'reading (audit R7): the count is Characters on your field only, this card included; either player\'s Character may be placed (the card says "Character", not "of your opponent\'s")',
  ],
};
