import type { CardScript } from '../../src/dsl.ts';

/** P-157 Monkey.D.Luffy. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const P_157: CardScript = {
  cardId: 'P-157',
  textHash: '1f8aee6d3ba57a',
  verified: {
    source: 'cards/overrides/P-157.json (card text in cards/data)',
    date: '2026-12-15',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'You may trash 1 card from your hand: play up to 1 {Elbaph} Character with a cost of 4 or less from your trash',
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
                      type: 'Elbaph',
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
  rulings: [
    'reading: the card trashed for the cost is in the trash when the effect resolves, so it may be the one played',
  ],
};
