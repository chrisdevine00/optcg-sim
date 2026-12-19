import type { CardScript } from '../../src/dsl.ts';

/** OP02-037 Nico Robin. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP02_037: CardScript = {
  cardId: 'OP02-037',
  textHash: '0a5e33a74e93b1',
  verified: {
    source: 'cards/overrides/OP02-037.json (Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        'Play up to 1 {FILM} or {Straw Hat Crew} Character with a cost of 2 or less from your hand',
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
