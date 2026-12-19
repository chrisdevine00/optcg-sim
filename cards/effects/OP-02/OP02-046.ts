import type { CardScript } from '../../src/dsl.ts';

/** OP02-046 Diable Jambe Venaison Shoot. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP02_046: CardScript = {
  cardId: 'OP02-046',
  textHash: '0d4c8ba58f6c02',
  verified: {
    source: 'cards/overrides/OP02-046.json (Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      kind: 'activate',
      when: 'main',
      label: "K.O. up to 1 of your opponent's rested Characters with a cost of 4 or less",
      effect: [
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
                      lte: 4,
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
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'Play up to 1 Character with a cost of 4 or less and no base effect from your hand',
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [
                    {
                      category: ['Character'],
                    },
                    {
                      cost: {
                        lte: 4,
                      },
                    },
                    {
                      hasBaseEffect: false,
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
