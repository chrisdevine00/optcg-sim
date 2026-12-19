import type { CardScript } from '../../src/dsl.ts';

/** OP07-093 Rob Lucci. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_093: CardScript = {
  cardId: 'OP07-093',
  textHash: '1b5f8f3e335cbb',
  verified: {
    source: 'cards/overrides/OP07-093.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'on-play',
      kind: 'auto',
      when: ['onPlay'],
      label:
        'Place 3 cards from your trash at the bottom of your deck: the opponent trashes 1 card from their hand; you may place up to 1 card from their trash at the bottom of their deck',
      cost: [
        {
          move: {
            from: 'trash',
            owner: 'you',
            pick: {
              exactly: 3,
            },
          },
          to: {
            zone: 'deck',
            position: 'bottom',
          },
        },
      ],
      effect: [
        {
          do: {
            trashFromHand: {
              from: 'hand',
              owner: 'opponent',
              chooser: 'opponent',
              pick: {
                exactly: 1,
              },
            },
          },
        },
        {
          do: {
            move: {
              what: {
                from: 'trash',
                owner: 'opponent',
                pick: {
                  upTo: 1,
                },
              },
              to: {
                zone: 'deck',
                position: 'bottom',
              },
            },
          },
        },
      ],
    },
  ],
};
