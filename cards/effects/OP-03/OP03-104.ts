import type { CardScript } from '../../src/dsl.ts';

/** OP03-104 Shirley. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_104: CardScript = {
  cardId: 'OP03-104',
  textHash: '0d64b0f3a46a6d',
  verified: {
    source:
      'cards/overrides/OP03-104.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label:
        "Look at up to 1 card from the top of your or your opponent's Life cards and place it at the top or bottom",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            lookAtLife: {
              owner: 'any',
              n: 1,
              place: 'topOrBottom',
            },
          },
        },
      ],
    },
  ],
};
