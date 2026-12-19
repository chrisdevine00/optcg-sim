import type { CardScript } from '../../src/dsl.ts';

/** OP06-080 Gecko Moria. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_080: CardScript = {
  cardId: 'OP06-080',
  textHash: '153216221eb0e4',
  verified: {
    source:
      'cards/overrides/OP06-080.json (official card list / Limitless page cross-check, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'attack',
      label:
        '[DON!! x1][When Attacking] rest 2 DON!!, trash 1 card from your hand: trash 2 cards from the top of your deck and play up to 1 {Thriller Bark Pirates} Character with a cost of 4 or less from your trash',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      cost: [
        {
          restDon: 2,
        },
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
            mill: {
              player: 'you',
              n: 2,
            },
          },
        },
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
                      type: 'Thriller Bark Pirates',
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
    'QA-OP06 Q39: the card trashed as a cost, and the two milled, are all candidates for the play',
    '"the specified number" in "2" is a rest-DON!! cost (active DON!!)',
  ],
};
