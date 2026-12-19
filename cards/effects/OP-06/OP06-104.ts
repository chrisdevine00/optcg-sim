import type { CardScript } from '../../src/dsl.ts';

/** OP06-104 Kikunojo. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP06_104: CardScript = {
  cardId: 'OP06-104',
  textHash: '167482410444f7',
  verified: {
    source: 'cards/overrides/OP06-104.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-ko',
      label:
        'If your opponent has 3 or less Life cards, add up to 1 card from the top of your deck to the top of your Life',
      kind: 'auto',
      when: ['onKO'],
      effect: [
        {
          if: {
            cmp: [
              {
                life: 'opponent',
              },
              '<=',
              3,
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
    },
    {
      id: 'trigger',
      label: 'If your opponent has 3 or less Life cards, play this card',
      kind: 'trigger',
      effect: [
        {
          if: {
            cmp: [
              {
                life: 'opponent',
              },
              '<=',
              3,
            ],
          },
          then: [
            {
              do: {
                play: {
                  what: {
                    from: 'self',
                    owner: 'you',
                  },
                },
              },
            },
          ],
        },
      ],
    },
  ],
};
