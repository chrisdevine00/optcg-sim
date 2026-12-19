import type { CardScript } from '../../src/dsl.ts';

/** OP06-039 You Ain't Even Worth Killing Time!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_039: CardScript = {
  cardId: 'OP06-039',
  textHash: '1d9781edc9419b',
  verified: {
    source: 'cards/overrides/OP06-039.json (Limitless page, cross-checked)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label:
        'Choose one: rest up to 1 opponent Character with a cost of 6 or less / K.O. up to 1 rested opponent Character with a cost of 6 or less',
      kind: 'activate',
      when: 'main',
      effect: [
        {
          chooseOne: [
            [
              {
                do: {
                  rest: {
                    from: 'characters',
                    owner: 'opponent',
                    filter: { cost: { lte: 6 } },
                    pick: { upTo: 1 },
                  },
                },
              },
            ],
            [
              {
                do: {
                  ko: {
                    from: 'characters',
                    owner: 'opponent',
                    filter: { all: [{ state: 'rested' }, { cost: { lte: 6 } }] },
                    pick: { upTo: 1 },
                  },
                },
              },
            ],
          ],
          labels: [
            "Rest up to 1 of your opponent's Characters with a cost of 6 or less",
            "K.O. up to 1 of your opponent's rested Characters with a cost of 6 or less",
          ],
        },
      ],
    },
    {
      id: 'trigger',
      label: "Activate this card's [Main] effect",
      kind: 'trigger',
      effect: [{ do: { activate: { ability: 'main', of: 'self' } } }],
    },
  ],
};
