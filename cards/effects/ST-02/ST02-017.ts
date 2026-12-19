import type { CardScript } from '../../src/dsl.ts';

/** ST02-017 Straw Sword. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const ST02_017: CardScript = {
  cardId: 'ST02-017',
  textHash: '11d8c0fd29f5c3',
  verified: {
    source: 'cards/overrides/ST02-017.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'main',
      label: "Rest up to 1 of your opponent's Characters",
      kind: 'activate',
      when: 'main',
      effect: [
        {
          do: {
            rest: {
              from: 'characters',
              owner: 'opponent',
              pick: {
                upTo: 1,
              },
            },
          },
        },
      ],
    },
    {
      id: 'trigger',
      label: 'Play up to 1 {Supernovas} type card with a cost of 2 or less from your hand',
      kind: 'trigger',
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
                      category: ['Character', 'Stage'],
                    },
                    {
                      type: 'Supernovas',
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
  rulings: [
    'QA-ST02 Q37: an already rested Character may be picked, nothing happens',
    'QA-ST02 Q38: an Event cannot be played (Character or Stage only)',
    "QA-ST02 Q39: the played card's [On Play] activates",
  ],
};
