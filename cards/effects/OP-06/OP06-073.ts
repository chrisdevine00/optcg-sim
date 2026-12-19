import type { CardScript } from '../../src/dsl.ts';

/** OP06-073 Shiki. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_073: CardScript = {
  cardId: 'OP06-073',
  textHash: '11382b691078a5',
  verified: {
    source:
      'cards/overrides/OP06-073.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label: 'If you have 8 or more DON!!, draw 1 card and trash 1 card from your hand',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            cmp: [
              {
                donOnField: 'you',
              },
              '>=',
              8,
            ],
          },
          then: [
            {
              do: {
                draw: 1,
              },
            },
            {
              do: {
                trashFromHand: {
                  from: 'hand',
                  owner: 'you',
                  pick: {
                    exactly: 1,
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
  rulings: [
    'reading: your own DON!! on the field (cost area and given); the trash is exactly 1 and may be the drawn card',
  ],
};
