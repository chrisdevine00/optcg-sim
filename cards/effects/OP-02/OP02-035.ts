import type { CardScript } from '../../src/dsl.ts';

/** OP02-035 Trafalgar Law. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP02_035: CardScript = {
  cardId: 'OP02-035',
  textHash: '074692bcfa3cde',
  verified: {
    source: 'cards/overrides/OP02-035.json (Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      kind: 'activate',
      when: 'activateMain',
      label:
        'DON!! 1 rested and return this Character to your hand: play up to 1 Character with a cost of 3 from your hand',
      cost: [
        {
          restDon: 1,
        },
        {
          move: {
            from: 'self',
            owner: 'you',
            pick: {
              exactly: 1,
            },
          },
          to: {
            zone: 'hand',
          },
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
                      category: ['Character'],
                    },
                    {
                      cost: {
                        eq: 3,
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
    'QA-OP02 Q31: the cost must be exactly 3 (the printed cost of a card in hand); the returned Character is already in the hand and may itself be played if its cost is 3 (it is cost 2, so it cannot)',
  ],
};
