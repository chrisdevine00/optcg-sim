import type { CardScript } from '../../src/dsl.ts';

/** OP03-113 Charlotte Perospero. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP03_113: CardScript = {
  cardId: 'OP03-113',
  textHash: '1b6cad3fbe32a2',
  verified: {
    source:
      'cards/overrides/OP03-113.json (official card list cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-ko',
      label:
        'Look at 3; reveal up to 1 {Big Mom Pirates} card and add it to your hand; the rest at the bottom in any order',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          do: {
            lookAtTop: {
              n: 3,
              take: [
                {
                  pick: {
                    upTo: 1,
                  },
                  filter: {
                    type: 'Big Mom Pirates',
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
    {
      id: 'trigger',
      label: 'You may trash 1 card from your hand: play this card',
      kind: 'trigger',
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
                from: 'self',
                owner: 'you',
              },
            },
          },
        },
      ],
    },
  ],
};
