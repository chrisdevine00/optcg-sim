import type { CardScript } from '../../src/dsl.ts';

/** OP06-089 Taralan. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_089: CardScript = {
  cardId: 'OP06-089',
  textHash: '0f670167d392e7',
  verified: {
    source: 'cards/overrides/OP06-089.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'mill',
      label: 'Trash 3 cards from the top of your deck',
      kind: 'auto',
      when: ['onPlay', 'onKO'],
      effect: [
        {
          do: {
            mill: {
              player: 'you',
              n: 3,
            },
          },
        },
      ],
    },
  ],
};
