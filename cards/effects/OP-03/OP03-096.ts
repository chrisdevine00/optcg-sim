import type { CardScript } from '../../src/dsl.ts';

/** OP03-096 Tempest Kick Sky Slicer. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g4.md). */
export const OP03_096: CardScript = {
  cardId: 'OP03-096',
  textHash: '04a0cb32f77faa',
  verified: {
    source: 'cards/overrides/OP03-096.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'main',
      label:
        "[Main] K.O. up to 1 of your opponent's Characters with a cost of 0 or your opponent's Stages with a cost of 3 or less",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            ko: {
              from: ['characters', 'stage'],
              owner: 'opponent',
              filter: {
                any: [
                  {
                    all: [
                      {
                        category: ['Character'],
                      },
                      {
                        cost: {
                          eq: 0,
                        },
                      },
                    ],
                  },
                  {
                    all: [
                      {
                        category: ['Stage'],
                      },
                      {
                        cost: {
                          lte: 3,
                        },
                      },
                    ],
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
      label: '[Trigger] Draw 2 cards',
      kind: 'trigger',
      effect: [
        {
          do: {
            draw: 2,
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (audit R22): one card in total, either a Character with a cost of 0 or a Stage with a cost of 3 or less',
  ],
};
