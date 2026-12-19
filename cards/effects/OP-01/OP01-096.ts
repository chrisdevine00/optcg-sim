import type { CardScript } from '../../src/dsl.ts';

/** OP01-096 King. Scripted from the verified text in cards/data (docs/research/OP-01-scripting-g4.md). */
export const OP01_096: CardScript = {
  cardId: 'OP01-096',
  textHash: '09a69941253f16',
  verified: {
    source: 'cards/overrides/OP01-096.json (Limitless OP-01 text page and card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "[On Play] DON!! -2: K.O. up to 1 of your opponent's Characters with a cost of 3 or less and up to 1 with a cost of 2 or less",
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          donMinus: 2,
        },
      ],
      effect: [
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                cost: {
                  lte: 3,
                },
              },
              pick: {
                upTo: 1,
              },
              bind: 'first',
            },
          },
        },
        {
          do: {
            ko: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                all: [
                  {
                    cost: {
                      lte: 2,
                    },
                  },
                  {
                    not: {
                      ref: 'first',
                    },
                  },
                ],
              },
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP01 Q81: one target is enough; reading R16: two different Characters, chosen one after the other (cost 3 or less, then another with cost 2 or less)',
  ],
};
