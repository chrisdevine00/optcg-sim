import type { CardScript } from '../../src/dsl.ts';

/** OP02-040 Brook. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP02_040: CardScript = {
  cardId: 'OP02-040',
  textHash: '02919ae4d6ad98',
  verified: {
    source: 'cards/overrides/OP02-040.json (Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        'Play up to 1 {FILM} or {Straw Hat Crew} Character with a cost of 3 or less from your hand',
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
                      category: ['Character'],
                    },
                    {
                      any: [
                        {
                          type: 'FILM',
                        },
                        {
                          type: 'Straw Hat Crew',
                        },
                      ],
                    },
                    {
                      cost: {
                        lte: 3,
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
