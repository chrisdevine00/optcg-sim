import type { CardScript } from '../../src/dsl.ts';

/** OP02-030 Kouzuki Oden. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP02_030: CardScript = {
  cardId: 'OP02-030',
  textHash: '0605df7a1e130e',
  verified: {
    source: 'cards/overrides/OP02-030.json (Limitless OP-02 text page, card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'set-active',
      kind: 'activate',
      when: 'activateMain',
      oncePerTurn: true,
      label: 'DON!! 3 rested: set this Character as active',
      cost: [
        {
          restDon: 3,
        },
      ],
      effect: [
        {
          do: {
            setActive: {
              from: 'self',
              owner: 'you',
            },
          },
        },
      ],
    },
    {
      id: 'on-ko',
      kind: 'auto',
      when: ['onKO'],
      label:
        '[On K.O.] Play up to 1 green {Land of Wano} Character with a cost of 3 from your deck; then shuffle your deck',
      effect: [
        {
          do: {
            play: {
              what: {
                from: 'deck',
                owner: 'you',
                filter: {
                  all: [
                    {
                      category: ['Character'],
                    },
                    {
                      color: 'Green',
                    },
                    {
                      type: 'Land of Wano',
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
        {
          do: {
            shuffleDeck: 'you',
          },
        },
      ],
    },
  ],
  rulings: [
    'QA-OP02 Q28: the cost must be exactly 3; Q29: the deck is shuffled whether or not a card was played',
    'reading (R18): the 3 DON!! may be rested while this Character is already active (nothing is set; QA-OP02 Q46 for OP02-065)',
  ],
};
