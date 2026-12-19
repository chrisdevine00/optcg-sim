import type { CardScript } from '../../src/dsl.ts';

/** OP04-041 Apis. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_041: CardScript = {
  cardId: 'OP04-041',
  textHash: '15dc178b06750e',
  verified: {
    source:
      'cards/overrides/OP04-041.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        'You may trash 2 cards from your hand: look at 5 cards from the top of your deck; reveal up to 1 {East Blue} type card and add it to your hand; place the rest at the bottom in any order',
      kind: 'auto',
      when: ['onPlay'],
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            pick: {
              exactly: 2,
            },
          },
        },
      ],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 5,
              take: [
                {
                  pick: {
                    upTo: 1,
                  },
                  filter: {
                    type: 'East Blue',
                  },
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
