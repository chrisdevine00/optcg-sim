import type { CardScript } from '../../src/dsl.ts';

/** EB01-010 There's No Way You Could Defeat Me!!. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_010: CardScript = {
  cardId: 'EB01-010',
  textHash: '19802b244e2655',
  verified: {
    source: 'cards/overrides/EB01-010.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      label: "K.O. up to 1 of your opponent's Characters with 6000 base power or less",
      kind: 'activate',
      when: 'counter',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                basePower: {
                  lte: 6000,
                },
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
      label: "K.O. up to 1 of your opponent's Characters with 5000 base power or less",
      kind: 'trigger',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                basePower: {
                  lte: 5000,
                },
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
