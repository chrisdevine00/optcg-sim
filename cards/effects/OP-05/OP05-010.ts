import type { CardScript } from '../../src/dsl.ts';

/** OP05-010 Nico Robin. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP05_010: CardScript = {
  cardId: 'OP05-010',
  textHash: '161b6a64bf7639',
  verified: {
    source: 'cards/overrides/OP05-010.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: "K.O. up to 1 of your opponent's Characters with 1000 power or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { power: { lte: 1000 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
