import type { CardScript } from '../../src/dsl.ts';

/** OP08-090 Hamlet. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP08_090: CardScript = {
  cardId: 'OP08-090',
  textHash: '101ace2bacb098',
  verified: {
    source: 'cards/overrides/OP08-090.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'Play up to 1 {SMILE} Character with a cost of 2 or less from your trash',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'trash',
                owner: 'you',
                filter: {
                  all: [
                    {
                      category: ['Character'],
                    },
                    {
                      type: 'SMILE',
                    },
                    {
                      cost: {
                        lte: 2,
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
        },
      ],
    },
  ],
};
