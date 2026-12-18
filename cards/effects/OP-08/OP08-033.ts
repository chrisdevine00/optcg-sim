import type { CardScript } from '../../src/dsl.ts';

/** OP08-033 Roddy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_033: CardScript = {
  cardId: 'OP08-033',
  textHash: '116536e232e131',
  verified: {
    source: 'cards/overrides/OP08-033.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'If your Leader has the {Minks} type and your opponent has 7 or more rested cards, K.O. up to 1 opponent rested Character with cost 2 or less',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            all: [
              {
                leader: {
                  type: 'Minks',
                },
              },
              {
                cmp: [
                  {
                    sum: [
                      {
                        count: {
                          from: 'field',
                          owner: 'opponent',
                          filter: {
                            state: 'rested',
                          },
                        },
                      },
                      {
                        donOnField: 'opponent',
                        state: 'rested',
                      },
                    ],
                  },
                  '>=',
                  7,
                ],
              },
            ],
          },
          then: [
            {
              do: {
                ko: {
                  from: 'characters',
                  owner: 'opponent',
                  filter: {
                    all: [
                      {
                        state: 'rested',
                      },
                      {
                        cost: {
                          lte: 2,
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
  ],
  rulings: ['reading R3: as OP08-028'],
};
