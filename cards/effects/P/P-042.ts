import type { CardScript } from '../../src/dsl.ts';

/** P-042 Roronoa Zoro. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_042: CardScript = {
  cardId: 'P-042',
  textHash: '1c667342d13926',
  verified: {
    source: 'cards/overrides/P-042.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'trigger',
      label: "K.O. up to 1 of your opponent's Characters with cost 4 or less",
      kind: 'trigger',
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 4 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
