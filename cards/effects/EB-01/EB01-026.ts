import type { CardScript } from '../../src/dsl.ts';

/** EB01-026 Prince Bellett. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const EB01_026: CardScript = {
  cardId: 'EB01-026',
  textHash: '01739585a201d9',
  verified: {
    source: 'cards/overrides/EB01-026.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'when-attacking',
      label:
        "[DON!! x1] If you have 1 or less cards in your hand, return up to 1 Character with cost 3 or less to the owner's hand",
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      effect: [
        {
          if: {
            cmp: [
              {
                hand: 'you',
              },
              '<=',
              1,
            ],
          },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'any',
                    filter: {
                      cost: {
                        lte: 3,
                      },
                    },
                    pick: {
                      upTo: 1,
                    },
                  },
                  to: {
                    zone: 'hand',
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
