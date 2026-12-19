import type { CardScript } from '../../src/dsl.ts';

/** OP03-089 Brannew. Scripted from the verified text in cards/data (docs/research/OP-03-scripting-g4.md). */
export const OP03_089: CardScript = {
  cardId: 'OP03-089',
  textHash: '0d7c5eb5b2c100',
  verified: {
    source: 'cards/overrides/OP03-089.json (official OP-03 card list, card text in cards/data)',
    date: '2026-12-19',
  },
  abilities: [
    {
      id: 'on-play',
      label:
        '[On Play] Look at 3 cards from the top of your deck; reveal up to 1 {Navy} type card other than [Brannew] and add it to your hand. Then, trash the rest',
      kind: 'auto',
      when: ['onPlay'],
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
                    all: [
                      {
                        type: 'Navy',
                      },
                      {
                        not: {
                          name: 'Brannew',
                        },
                      },
                    ],
                  },
                  reveal: true,
                  to: 'hand',
                },
              ],
              rest: 'trash',
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP03 Q35: the type must be exactly {Navy}; {Former Navy} and {Neo Navy} do not qualify',
    'reading: any card category; the search may take nothing, and every card not taken is trashed',
  ],
};
