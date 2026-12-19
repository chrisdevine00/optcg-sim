import type { CardScript } from '../../src/dsl.ts';

/** OP04-098 Toko. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP04_098: CardScript = {
  cardId: 'OP04-098',
  textHash: '1d10bf310a4ead',
  verified: {
    source: 'cards/overrides/OP04-098.json (Limitless page, cross-checked 2026-12-18)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        'Trash 2 {Land of Wano} cards from your hand: if you have 1 or less Life, add 1 card from the top of your deck to the top of your Life',
      cost: [
        {
          trash: {
            from: 'hand',
            owner: 'you',
            filter: {
              type: 'Land of Wano',
            },
            pick: {
              exactly: 2,
            },
          },
        },
      ],
      effect: [
        {
          if: {
            cmp: [
              {
                life: 'you',
              },
              '<=',
              1,
            ],
          },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'deckTop',
                    owner: 'you',
                    pick: {
                      exactly: 1,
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
    },
  ],
  rulings: [
    'R24: the cost is payable with any Life; the Life count is read after paying it; the add is mandatory when the deck has a card',
  ],
};
