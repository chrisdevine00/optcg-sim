import type { CardScript } from '../../src/dsl.ts';

/** ST09-014 Narikabura Arrow. Scripted from the verified text in cards/data (docs/research/ST-01-09-scripting-g6.md). */
export const ST09_014: CardScript = {
  cardId: 'ST09-014',
  textHash: '07645f6d8b9541',
  verified: {
    source:
      'cards/overrides/ST09-014.json (official card list, series 569009, read 2026-12-18; card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'counter',
      kind: 'activate',
      when: 'counter',
      label:
        "[Counter] If you have 2 or less Life cards, give up to 1 of your opponent's Leader or Character cards -3000 power during this turn",
      effect: [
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
                power: {
                  target: {
                    from: ['leader', 'characters'],
                    owner: 'opponent',
                    pick: {
                      upTo: 1,
                    },
                  },
                  amount: -3000,
                  duration: 'thisTurn',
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
      label:
        'You may trash 2 cards from your hand: add up to 1 card from the top of your deck to the top of your Life cards',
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
    'reading: the "If" is an effect condition read when the [Counter] resolves (as OP03-118 / ST29-017): with 3 or more Life the Event is used and nothing happens',
  ],
};
