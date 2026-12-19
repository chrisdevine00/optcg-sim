import type { CardScript } from '../../src/dsl.ts';

/** OP05-027 Trafalgar Law. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_027: CardScript = {
  cardId: 'OP05-027',
  textHash: '1d3485953792a5',
  verified: {
    source: 'cards/overrides/OP05-027.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        "You may trash this Character: rest up to 1 of your opponent's Characters with a cost of 3 or less",
      kind: 'activate',
      when: 'activateMain',
      cost: [{ trashSelf: true }],
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              filter: { cost: { lte: 3 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
