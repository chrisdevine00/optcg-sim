import type { CardScript } from '../../src/dsl.ts';

/** ST37-002 Usopp. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST37_002: CardScript = {
  cardId: 'ST37-002',
  textHash: '0612cbde0c9705',
  verified: {
    source: 'cards/overrides/ST37-002.json (card text in cards/data)',
    date: '2026-12-15',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-ko',
      label: "K.O. up to 1 of your opponent's Characters with 2000 power or less",
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                power: {
                  lte: 2000,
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
