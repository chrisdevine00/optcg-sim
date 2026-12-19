import type { CardScript } from '../../src/dsl.ts';

/** OP02-032 Shishilian. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP02_032: CardScript = {
  cardId: 'OP02-032',
  textHash: '1f021c1147286b',
  verified: {
    source: 'cards/overrides/OP02-032.json (Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        'You may rest 2 DON!!: set up to 1 of your {Minks} Characters with a cost of 5 or less as active',
      cost: [
        {
          restDon: 2,
        },
      ],
      effect: [
        {
          do: {
            setActive: {
              from: 'characters',
              owner: 'you',
              filter: {
                all: [
                  {
                    type: 'Minks',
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
};
