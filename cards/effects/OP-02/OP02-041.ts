import type { CardScript } from '../../src/dsl.ts';

/** OP02-041 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP02_041: CardScript = {
  cardId: 'OP02-041',
  textHash: '1941fdf9e86ae1',
  verified: {
    source: 'cards/overrides/OP02-041.json (Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  keywords: ['Blocker'],
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        'Play up to 1 {FILM} or {Straw Hat Crew} Character with a cost of 4 or less from your hand',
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
                        lte: 4,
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
