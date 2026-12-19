import type { CardScript } from '../../src/dsl.ts';

/** OP01-095 Kyoshirou. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g4.md). */
export const OP01_095: CardScript = {
  cardId: 'OP01-095',
  textHash: '16d65e77f35cc4',
  verified: {
    source: 'cards/overrides/OP01-095.json (Limitless OP-01 text page and card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label: '[On Play] Draw 1 card if you have 8 or more DON!! cards on your field',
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
          ],
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q79/Q80: all DON!! on the field count, given ones included; no colon: an effect if',
  ],
};
