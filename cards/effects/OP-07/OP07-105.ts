import type { CardScript } from '../../src/dsl.ts';

/** OP07-105 Pythagoras. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_105: CardScript = {
  cardId: 'OP07-105',
  textHash: '1ff078e1cd18a7',
  verified: {
    source: 'cards/overrides/OP07-105.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-ko',
      kind: 'auto',
      when: ['onKO'],
      label:
        'If you have 2 or less Life cards, play up to 1 {Egghead} Character with cost 4 or less from your trash rested',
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
                            lte: 4,
                          },
                        },
                      ],
                    },
                    pick: {
                      upTo: 1,
                    },
                  },
                  rested: true,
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
      label: 'If your Leader is [Vegapunk], play this card',
      effect: [
        {
          if: {
            leader: {
              name: 'Vegapunk',
            },
          },
          then: [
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
    },
  ],
};
