import type { CardScript } from '../../src/dsl.ts';

/** ST09-008 Shimotsuki Ushimaru. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const ST09_008: CardScript = {
  cardId: 'ST09-008',
  textHash: '1b2d0a079e9138',
  verified: {
    source:
      'cards/overrides/ST09-008.json (official card list, series 569009, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'attack',
      kind: 'auto',
      when: ['whenAttacking'],
      conditions: [
        {
          donGiven: 1,
        },
      ],
      label:
        '[DON!! x1] [When Attacking] You may add 1 card from the top or bottom of your Life cards to your hand: play up to 1 yellow {Land of Wano} Character with a cost of 4 or less from your hand',
      cost: [
        {
          lifeToHand: {
            from: 'topOrBottom',
            n: 1,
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
                      color: 'Yellow',
                    },
                    {
                      type: 'Land of Wano',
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
    'QA-ST09 Q3: the card just added to the hand from Life may itself be played (the play is chosen after the cost)',
  ],
};
