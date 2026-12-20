import type { CardScript } from '../../src/dsl.ts';

/** ST09-005 Kouzuki Oden. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const ST09_005: CardScript = {
  cardId: 'ST09-005',
  textHash: '1ab000eb2a4e45',
  verified: {
    source:
      'cards/overrides/ST09-005.json (official card list, series 569009, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'double-attack',
      label: '[DON!! x1] This Character gains [Double Attack]',
      kind: 'permanent',
      conditions: [
        {
          donGiven: 1,
        },
      ],
      apply: [
        {
          grant: {
            target: {
              from: 'self',
              owner: 'you',
            },
            keyword: 'Double Attack',
          },
        },
      ],
    },
    {
      id: 'on-ko',
      kind: 'auto',
      when: ['onKO'],
      label:
        '[On K.O.] You may trash 2 cards from your hand: add up to 1 card from the top of your deck to the top of your Life cards',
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
            move: {
              what: {
                from: 'deckTop',
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'life',
                position: 'top',
              },
            },
          },
        },
      ],
    },
  ],
  rulings: [
    'reading: the 2-card trash is the cost (payable only with 2 or more cards in hand); the card goes face-down to the top of Life; "up to 1" may add nothing',
  ],
};
