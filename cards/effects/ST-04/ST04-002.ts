import type { CardScript } from '../../src/dsl.ts';

/** ST04-002 Ulti. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST04_002: CardScript = {
  cardId: 'ST04-002',
  textHash: '0d508b17c961a7',
  verified: {
    source: 'cards/overrides/ST04-002.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label: 'DON!! -1: play up to 1 [Page One] card with a cost of 4 or less from your hand',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          donMinus: 1,
        },
      ],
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
                      name: 'Page One',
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
  rulings: ['QA-ST04 Q56: playable with no [Page One] in hand (the up to 1 is asked at max 0)'],
};
