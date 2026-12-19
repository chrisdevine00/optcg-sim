import type { CardScript } from '../../src/dsl.ts';

/** OP08-026 Giovanni. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_026: CardScript = {
  cardId: 'OP08-026',
  textHash: '00ab01023e29c7',
  verified: {
    source: 'cards/overrides/OP08-026.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        '[DON!! x1] Up to 1 opponent rested Character with cost 1 or less skips its next Refresh Phase',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      effect: [
        {
          do: {
            skipRefresh: {
              from: 'characters',
              owner: 'opponent',
              filter: {
                all: [
                  {
                    state: 'rested',
                  },
                  {
                    cost: {
                      lte: 1,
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
};
