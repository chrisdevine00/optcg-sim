import type { CardScript } from '../../src/dsl.ts';

/** P-108 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_108: CardScript = {
  cardId: 'P-108',
  textHash: '0660699a4e62ba',
  verified: {
    source: 'cards/overrides/P-108.json (card text in cards/data)',
    date: '2026-12-15',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-ko',
      label: 'Set up to 2 of your DON!! cards as active',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          do: {
            setActive: {
              from: 'donCostArea',
              owner: 'you',
              pick: {
                upTo: 2,
              },
            },
          },
        },
      ],
    },
  ],
};
