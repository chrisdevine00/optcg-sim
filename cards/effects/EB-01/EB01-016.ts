import type { CardScript } from '../../src/dsl.ts';

/** EB01-016 Bingoh. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_016: CardScript = {
  cardId: 'EB01-016',
  textHash: '0ec1055a9f0ff4',
  verified: {
    source: 'cards/overrides/EB01-016.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'ko',
      label:
        "You may rest this Character: K.O. up to 1 of your opponent's rested Characters with a cost of 1 or less",
      kind: 'activate',
      when: 'activateMain',
      cost: [
        {
          restSelf: true,
        },
      ],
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
                      lte: 1,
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
