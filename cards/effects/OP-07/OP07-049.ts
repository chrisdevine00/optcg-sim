import type { CardScript } from '../../src/dsl.ts';

/** OP07-049 Buckin. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_049: CardScript = {
  cardId: 'OP07-049',
  textHash: '0e996017929a9b',
  verified: {
    source: 'cards/overrides/OP07-049.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label: 'Play up to 1 [Edward Weevil] with a cost of 4 or less from your hand rested',
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [
                    {
                      name: 'Edward Weevil',
                    },
                    {
                      cost: {
                        lte: 4,
                      },
                    },
                  ],
                },
                pick: {
                  upTo: 1,
                },
              },
              rested: true,
            },
          },
        },
      ],
    },
  ],
};
