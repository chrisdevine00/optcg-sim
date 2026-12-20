import type { CardScript } from '../../src/dsl.ts';

/** ST09-015 Thunder Bagua. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const ST09_015: CardScript = {
  cardId: 'ST09-015',
  textHash: '16156ac9c83a62',
  verified: {
    source:
      'cards/overrides/ST09-015.json (official card list, series 569009, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      kind: 'activate',
      when: 'counter',
      label:
        "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then, if you have 2 or less Life cards, add up to 1 of your opponent's Characters with a cost of 3 or less to the top or bottom of the owner's Life cards face-up",
      effect: [
        {
          do: {
            power: {
              target: {
                from: ['leader', 'characters'],
                owner: 'you',
                pick: {
                  upTo: 1,
                },
              },
              amount: 4000,
              duration: 'battle',
            },
          },
        },
        {
          if: {
            cmp: [
              {
                life: 'you',
              },
              '<=',
              2,
            ],
          },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'characters',
                    owner: 'opponent',
                    filter: {
                      cost: {
                        lte: 3,
                      },
                    },
                    pick: {
                      upTo: 1,
                    },
                  },
                  to: {
                    zone: 'life',
                    position: 'topOrBottom',
                    faceUp: true,
                  },
                },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'trigger',
      kind: 'trigger',
      label: 'Draw 1 card',
      effect: [
        {
          do: {
            draw: 1,
          },
        },
      ],
    },
  ],
  rulings: [
    'reading (EB02-057): the Character goes to the top or bottom (its controller\'s choice) of its owner\'s Life, face-up; a removal, so protection applies; the Life condition is read after the +4000, which does not change Life; "then" runs even when no one got the +4000',
  ],
};
