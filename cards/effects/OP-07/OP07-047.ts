import type { CardScript } from '../../src/dsl.ts';

/** OP07-047 Trafalgar Law. Scripted from the verified text in cards/data (effect-dsl.md E-D1). */
export const OP07_047: CardScript = {
  cardId: 'OP07-047',
  textHash: '1a596b35803dcd',
  verified: {
    source: 'cards/overrides/OP07-047.json (card text in cards/data)',
    date: '2026-12-18',
  },
  abilities: [
    {
      id: 'activate',
      label:
        'You may return this Character to your hand: if your opponent has 6 or more cards in hand, they place 1 card from their hand at the bottom of their deck',
      kind: 'activate',
      when: 'activateMain',
      cost: [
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
          if: {
            cmp: [
              {
                hand: 'opponent',
              },
              '>=',
              6,
            ],
          },
          then: [
            {
              do: {
                move: {
                  what: {
                    from: 'hand',
                    owner: 'opponent',
                    chooser: 'opponent',
                    pick: {
                      exactly: 1,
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
    },
  ],
  rulings: [
    'reading: the hand check follows the cost colon, so it is an effect condition: the return is paid and stays paid when the opponent has 5 or fewer cards; the opponent chooses the card',
  ],
};
