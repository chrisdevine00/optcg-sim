import type { CardScript } from '../../src/dsl.ts';

/** OP07-072 Porche. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_072: CardScript = {
  cardId: 'OP07-072',
  textHash: '1019bf7762246d',
  verified: {
    source: 'cards/overrides/OP07-072.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'DON!! −1: look at 5 cards, reveal up to 1 {Foxy Pirates} card and add it to your hand, place the rest at the bottom in any order, then play up to 1 purple Character card with 4000 power or less from your hand',
      kind: 'auto',
      when: ['onPlay'],
      cost: [{ donMinus: 1 }],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                {
                  pick: { upTo: 1 },
                  filter: { type: 'Foxy Pirates' },
                  reveal: true,
                  to: 'hand',
                },
              ],
              rest: 'bottomAnyOrder',
            },
          },
        },
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: {
                  all: [{ category: ['Character'] }, { color: 'Purple' }, { power: { lte: 4000 } }],
                },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: "Then, place the rest ... and play" is one sequence; the card just added to hand may be the one played; the play is asked at "up to 1" whatever the hand holds (hidden-gate rule)',
  ],
};
