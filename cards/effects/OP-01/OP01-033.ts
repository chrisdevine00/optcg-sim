import type { CardScript } from '../../src/dsl.ts';

/** OP01-033 Izo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP01_033: CardScript = {
  cardId: 'OP01-033',
  textHash: '0cc8c676205332',
  verified: {
    source: 'cards/overrides/OP01-033.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: "[On Play] Rest up to 1 of your opponent's Characters with a cost of 4 or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            rest: {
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
