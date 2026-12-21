import type { CardScript } from '../../src/dsl.ts';

/** P-140 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_140: CardScript = {
  cardId: 'P-140',
  textHash: '1e6a508c352d75',
  keywords: ['Blocker'],
  verified: {
    source: 'cards/overrides/P-140.json (official Japanese card list, read by hand 2026-12-21)',
    date: '2026-12-21',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Give up to 2 rested DON!! cards to your Leader or 1 of your Characters',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            giveDon: {
              n: 2,
              state: 'rested',
              to: { from: ['leader', 'characters'], owner: 'you', pick: { exactly: 1 } },
            },
          },
        },
      ],
    },
  ],
};
