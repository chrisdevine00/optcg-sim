import type { CardScript } from '../../src/dsl.ts';

/** OP06-099 Aisa. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_099: CardScript = {
  cardId: 'OP06-099',
  textHash: '01987b756d5f4f',
  verified: {
    source: 'cards/overrides/OP06-099.json (card text in cards/data)',
    date: '2026-12-18',
  },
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
