import type { CardScript } from '../../src/dsl.ts';

/** OP02-011 Vista. Scripted from the verified text in cards/data (OP-02 group 1). */
export const OP02_011: CardScript = {
  cardId: 'OP02-011',
  textHash: '12e63fc429fb2f',
  verified: {
    source: 'cards/overrides/OP02-011.json (Limitless cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: "K.O. up to 1 of your opponent's Characters with 3000 power or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: { power: { lte: 3000 } },
              pick: { upTo: 1 },
            },
          },
        },
      ],
    },
  ],
};
