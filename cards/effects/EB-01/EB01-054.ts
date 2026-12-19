import type { CardScript } from '../../src/dsl.ts';

/** EB01-054 Gan.Fall. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_054: CardScript = {
  cardId: 'EB01-054',
  textHash: '00a8e0cd9916d9',
  verified: {
    source: 'cards/overrides/EB01-054.json (card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      label:
        "If your opponent has 1 or less Life cards, K.O. up to 1 of your opponent's Characters with a cost of 3 or less",
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          if: {
            cmp: [
              {
                life: 'opponent',
              },
              '<=',
              1,
            ],
          },
          then: [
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
                },
              },
            },
          ],
        },
      ],
    },
  ],
};
