import type { CardScript } from '../../src/dsl.ts';

/** P-101 Tony Tony.Chopper. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_101: CardScript = {
  cardId: 'P-101',
  textHash: '11b8f677667fea',
  verified: { source: 'cards/overrides/P-101.json (card text in cards/data)', date: '2026-12-21' },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label: '[On Play] Give up to 1 rested DON!! card to your Leader',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            giveDon: {
              n: 1,
              state: 'rested',
              to: { from: 'leader', owner: 'you', pick: { upTo: 1 } },
            },
          },
        },
      ],
    },
  ],
};
