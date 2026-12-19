import type { CardScript } from '../../src/dsl.ts';

/** OP07-046 Sengoku. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_046: CardScript = {
  cardId: 'OP07-046',
  textHash: '00a7db1471063b',
  verified: {
    source: 'cards/overrides/OP07-046.json (card text in cards/data)',
    date: '2026-11-24',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'Look at 5 cards from the top of your deck; reveal up to 1 {The Seven Warlords of the Sea} card and add it to your hand; place the rest at the bottom in any order',
      kind: 'auto',
      when: ['onPlay'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                {
                  pick: { upTo: 1 },
                  filter: { type: 'The Seven Warlords of the Sea' },
                  reveal: true,
                  to: 'hand',
                },
              ],
              rest: 'bottomAnyOrder',
            },
          },
        },
      ],
    },
  ],
};
