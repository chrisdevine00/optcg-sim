import type { CardScript } from '../../src/dsl.ts';

/** OP06-063 Vinsmoke Sora. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_063: CardScript = {
  cardId: 'OP06-063',
  textHash: '1d8a3ac2e30a4d',
  verified: {
    source:
      'cards/overrides/OP06-063.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        "Trash 1 card from your hand: if you have DON!! equal or fewer than your opponent's, add up to 1 {The Vinsmoke Family} Character with 4000 power or less from your trash to your hand",
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
        },
      ],
      effect: [
        {
          if: {
            cmp: [
              {
                donOnField: 'you',
              },
              '<=',
              {
                donOnField: 'opponent',
              },
            ],
          },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'trash',
                    owner: 'you',
                    filter: {
                      all: [
                        {
                          category: ['Character'],
                        },
                        {
                          type: 'The Vinsmoke Family',
                        },
                        {
                          power: {
                            lte: 4000,
                          },
                        },
                      ],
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
  rulings: [
    'reading: the "If" is after the colon, so it is an effect condition: the hand card is trashed even when the DON!! condition is false (B3A-R1)',
  ],
};
